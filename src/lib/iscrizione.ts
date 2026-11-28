import { supabase } from './supabase'
import type { Anagrafica, Disponibilita, Settimana } from './tipi'

/** Chiave di una casella della disponibilità: settimana|fascia oraria */
export const chiaveDisp = (settimana: number, fasciaOraria: number) => `${settimana}|${fasciaOraria}`

export async function caricaIscrizione(profiloId: string) {
  const [a, d] = await Promise.all([
    supabase.from('anagrafiche').select('*').eq('profilo_id', profiloId).maybeSingle(),
    supabase.from('disponibilita').select('profilo_id, settimana, fascia_oraria_id').eq('profilo_id', profiloId),
  ])
  if (a.error) throw a.error
  if (d.error) throw d.error
  return { anagrafica: (a.data as Anagrafica | null) ?? null, disponibilita: (d.data as Disponibilita[]) ?? [] }
}

export type DatiAnagrafica = Omit<Anagrafica, 'profilo_id' | 'completata_il' | 'updated_at'>

/** Salva anagrafica e disponibilità (solo le settimane ancora aperte si possono cambiare) */
export async function salvaIscrizione(
  profiloId: string,
  dati: { nome: string; cognome: string; telefono: string },
  anagrafica: DatiAnagrafica,
  caselle: Set<string>,
  settimaneAperte: Settimana[],
) {
  const r1 = await supabase.rpc('aggiorna_miei_dati', { p_nome: dati.nome, p_cognome: dati.cognome, p_telefono: dati.telefono })
  if (r1.error) throw r1.error
  const pulito = Object.fromEntries(Object.entries(anagrafica).map(([k, v]) => [k, typeof v === 'string' ? v.trim() || null : v]))
  const r2 = await supabase.from('anagrafiche').upsert({ profilo_id: profiloId, ...pulito }, { onConflict: 'profilo_id' })
  if (r2.error) throw r2.error
  const numeri = settimaneAperte.map((s) => s.numero)
  if (!numeri.length) return
  const r3 = await supabase.from('disponibilita').delete().eq('profilo_id', profiloId).in('settimana', numeri)
  if (r3.error) throw r3.error
  const righe = [...caselle]
    .map((k) => k.split('|').map(Number))
    .filter(([s]) => numeri.includes(s))
    .map(([settimana, fascia_oraria_id]) => ({ profilo_id: profiloId, settimana, fascia_oraria_id }))
  if (righe.length) {
    const r4 = await supabase.from('disponibilita').insert(righe)
    if (r4.error) throw r4.error
  }
}

/** Età in anni compiuti a una certa data */
export function eta(dataNascita: string, al = new Date()): number {
  const n = new Date(dataNascita + 'T12:00:00')
  let anni = al.getFullYear() - n.getFullYear()
  if (al.getMonth() < n.getMonth() || (al.getMonth() === n.getMonth() && al.getDate() < n.getDate())) anni--
  return anni
}

/** Riassunto della disponibilità: "S1 M·P  S2 —" con le iniziali delle fasce orarie */
export function riassuntoDisp(disp: Disponibilita[], settimane: Settimana[], fasceOrarie: { id: number; nome: string }[]): string {
  return settimane.map((s) => {
    const f = fasceOrarie.filter((x) => disp.some((d) => d.settimana === s.numero && d.fascia_oraria_id === x.id))
    return `S${s.numero} ${f.length ? f.map((x) => x.nome[0]).join('·') : '—'}`
  }).join('  ')
}
