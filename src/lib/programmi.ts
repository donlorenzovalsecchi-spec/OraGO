import { supabase } from './supabase'
import type { Gioco, Programma, SlotGioco } from './tipi'

/** Programma di una settimana: attività comuni (fascia vuota) + quelle della fascia indicata */
export async function caricaProgrammi(settimana: number, fasciaId: number | null | 'tutte'): Promise<Programma[]> {
  let q = supabase.from('programmi').select('*').eq('settimana', settimana)
  if (fasciaId !== 'tutte') q = fasciaId ? q.or(`fascia_id.is.null,fascia_id.eq.${fasciaId}`) : q.is('fascia_id', null)
  const [{ data, error }, giochi] = await Promise.all([
    q.order('giorno').order('ora_inizio', { nullsFirst: true }),
    giochiComeProgramma(settimana, fasciaId).catch(() => [] as Programma[]),
  ])
  if (error) throw error
  return [...((data as Programma[]) ?? []), ...giochi]
    .sort((a, b) => a.giorno.localeCompare(b.giorno) || (a.ora_inizio ?? '').localeCompare(b.ora_inizio ?? ''))
}

/** I giochi approvati della settimana, mostrati come righe del programma */
async function giochiComeProgramma(settimana: number, fasciaId: number | null | 'tutte'): Promise<Programma[]> {
  const { data: sett } = await supabase.from('settimane').select('inizio, fine').eq('numero', settimana).maybeSingle()
  if (!sett) return []
  const [sl, campi] = await Promise.all([
    supabase.from('slot_giochi').select('*').gte('giorno', sett.inizio).lte('giorno', sett.fine),
    supabase.from('campi').select('id, nome'),
  ])
  const slot = (sl.data as SlotGioco[]) ?? []
  if (!slot.length) return []
  let q = supabase.from('giochi').select('*').eq('stato', 'approvato').in('slot_id', slot.map((x) => x.id))
  if (fasciaId !== 'tutte') q = fasciaId ? q.eq('fascia_id', fasciaId) : q.eq('fascia_id', -1)
  const { data } = await q
  return ((data as Gioco[]) ?? []).map((g) => {
    const s = slot.find((x) => x.id === g.slot_id)!
    return {
      id: g.id, settimana, fascia_id: g.fascia_id, giorno: s.giorno, ora_inizio: g.ora_inizio ?? s.ora_inizio, ora_fine: g.ora_fine ?? s.ora_fine,
      attivita: `Gioco: ${g.nome}`, luogo: ((campi.data as { id: number; nome: string }[]) ?? []).find((c) => c.id === g.campo_id)?.nome ?? null,
      note: null, updated_at: g.created_at,
    }
  })
}

export function ultimoAggiornamento(righe: Programma[]): string | null {
  return righe.reduce<string | null>((m, r) => (!m || r.updated_at > m ? r.updated_at : m), null)
}
