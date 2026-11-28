import { supabase } from './supabase'
import type { Questionario, Risposta } from './tipi'

export interface QuestionarioStato { q: Questionario; aperto: boolean; risposta: Risposta | null }

/** Questionari con stato di apertura per l'utente collegato e l'eventuale risposta già data */
export async function mieiQuestionari(profiloId: string): Promise<QuestionarioStato[]> {
  const [q, r] = await Promise.all([
    supabase.from('questionari').select('*').order('tipo', { ascending: false }).order('settimana'),
    supabase.from('risposte').select('*').eq('profilo_id', profiloId),
  ])
  if (q.error) throw q.error
  const questionari = (q.data as Questionario[]) ?? []
  const aperti = await Promise.all(questionari.map((x) => supabase.rpc('questionario_aperto', { q: x.id }).then((res) => res.data === true)))
  return questionari.map((x, i) => ({ q: x, aperto: aperti[i], risposta: ((r.data as Risposta[]) ?? []).find((y) => y.questionario_id === x.id) ?? null }))
}

export function media(valori: number[]): number | null {
  return valori.length ? Math.round((valori.reduce((a, b) => a + b, 0) / valori.length) * 10) / 10 : null
}
