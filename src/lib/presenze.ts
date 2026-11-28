import { supabase } from './supabase'
import type { Conferma, Presenza, Settimana } from './tipi'

export const chiaveCella = (giorno: string, fasciaOraria: number) => `${giorno}|${fasciaOraria}`

export async function miePresenze(profiloId: string, s: Settimana) {
  const [p, c] = await Promise.all([
    supabase.from('presenze').select('*').eq('profilo_id', profiloId).gte('giorno', s.inizio).lte('giorno', s.fine),
    supabase.from('presenze_conferme').select('*').eq('profilo_id', profiloId).eq('settimana', s.numero).maybeSingle(),
  ])
  if (p.error) throw p.error
  return { presenze: (p.data as Presenza[]) ?? [], conferma: (c.data as Conferma | null) ?? null }
}

/** Sostituisce le presenze di una persona per la settimana e registra la conferma */
export async function salvaPresenze(profiloId: string, s: Settimana, celle: Set<string>) {
  const del = await supabase.from('presenze').delete().eq('profilo_id', profiloId).gte('giorno', s.inizio).lte('giorno', s.fine)
  if (del.error) throw del.error
  const righe = [...celle].map((k) => {
    const [giorno, fo] = k.split('|')
    return { profilo_id: profiloId, giorno, fascia_oraria_id: Number(fo) }
  })
  if (righe.length) {
    const ins = await supabase.from('presenze').insert(righe)
    if (ins.error) throw ins.error
  }
  const conf = await supabase.from('presenze_conferme').upsert({ profilo_id: profiloId, settimana: s.numero, confermata_il: new Date().toISOString() })
  if (conf.error) throw conf.error
}
