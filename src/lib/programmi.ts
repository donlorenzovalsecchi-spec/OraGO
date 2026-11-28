import { supabase } from './supabase'
import type { Programma } from './tipi'

/** Programma di una settimana: attività comuni (fascia vuota) + quelle della fascia indicata */
export async function caricaProgrammi(settimana: number, fasciaId: number | null | 'tutte'): Promise<Programma[]> {
  let q = supabase.from('programmi').select('*').eq('settimana', settimana)
  if (fasciaId !== 'tutte') q = fasciaId ? q.or(`fascia_id.is.null,fascia_id.eq.${fasciaId}`) : q.is('fascia_id', null)
  const { data, error } = await q.order('giorno').order('ora_inizio', { nullsFirst: true })
  if (error) throw error
  return (data as Programma[]) ?? []
}

export function ultimoAggiornamento(righe: Programma[]): string | null {
  return righe.reduce<string | null>((m, r) => (!m || r.updated_at > m ? r.updated_at : m), null)
}
