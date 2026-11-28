import { supabase } from './supabase'
import type { Campo, Compito, Gioco, Punteggio, Squadra, SlotGioco, TipoGioco } from './tipi'

export async function caricaListeGiochi() {
  const [c, t] = await Promise.all([
    supabase.from('campi').select('*').order('ordine').order('nome'),
    supabase.from('tipi_gioco').select('*').order('ordine'),
  ])
  if (c.error) throw c.error
  if (t.error) throw t.error
  return { campi: (c.data as Campo[]) ?? [], tipi: (t.data as TipoGioco[]) ?? [] }
}

/** Slot da oggi in avanti (o di un giorno), per una fascia: quelli della fascia + quelli per tutte */
export async function caricaSlot(opz: { dal?: string; giorno?: string; fasciaId?: number | null }): Promise<SlotGioco[]> {
  let q = supabase.from('slot_giochi').select('*')
  if (opz.giorno) q = q.eq('giorno', opz.giorno)
  if (opz.dal) q = q.gte('giorno', opz.dal)
  if (opz.fasciaId) q = q.or(`fascia_id.is.null,fascia_id.eq.${opz.fasciaId}`)
  const { data, error } = await q.order('giorno').order('ora_inizio')
  if (error) throw error
  return (data as SlotGioco[]) ?? []
}

export async function caricaGiochi(slotIds: string[]): Promise<Gioco[]> {
  if (!slotIds.length) return []
  const { data, error } = await supabase.from('giochi').select('*').in('slot_id', slotIds).order('created_at')
  if (error) throw error
  return (data as Gioco[]) ?? []
}

/** Campi liberi in uno slot (escluso eventualmente il gioco che si sta modificando) */
export async function campiLiberi(campi: Campo[], slotId: string, escludi?: string): Promise<Set<number>> {
  const occupati = await Promise.all(campi.map((c) =>
    supabase.rpc('campo_occupato', { p_campo: c.id, p_slot: slotId, p_escludi: escludi ?? null }).then((r) => r.data === true)))
  return new Set(campi.filter((_, i) => !occupati[i]).map((c) => c.id))
}

export async function animatoriFascia(fasciaId: number): Promise<{ id: string; nome: string; cognome: string }[]> {
  const { data, error } = await supabase.rpc('animatori_fascia', { f: fasciaId })
  if (error) throw error
  return data ?? []
}

/** Quanti animatori servono in tutto per i compiti, con il numero di squadre della fascia */
export function animatoriNecessari(compiti: Compito[], squadre: number): number {
  return compiti.reduce((t, c) => t + (c.per === 'squadra' ? c.quanti * Math.max(1, squadre) : c.quanti), 0)
}

export const testoCompito = (c: Compito) => `${c.quanti} ${c.per === 'squadra' ? 'per squadra' : 'in tutto'}`

export const STATI_GIOCO = { proposto: 'Da approvare', approvato: 'Approvato', rifiutato: 'Non approvato' } as const

/** Punti del tipo di gioco per una posizione (oltre l'ultima: 0) */
export const puntiPer = (tipo: TipoGioco | undefined, posizione: number) => tipo?.punti[posizione - 1] ?? 0

export interface RigaClassifica { squadra: Squadra; punti: number; posizione: number; giochi: number }

/** Classifica con parimerito: a punti uguali stessa posizione, la successiva salta (1, 1, 3) */
export function calcolaClassifica(squadre: Squadra[], punteggi: Punteggio[]): RigaClassifica[] {
  const righe = squadre.map((s) => {
    const mie = punteggi.filter((p) => p.squadra_id === s.id && !p.annullato)
    return { squadra: s, punti: mie.reduce((t, p) => t + p.punti, 0), giochi: mie.filter((p) => p.posizione !== null).length, posizione: 0 }
  }).sort((a, b) => b.punti - a.punti || a.squadra.ordine - b.squadra.ordine || a.squadra.nome.localeCompare(b.squadra.nome))
  righe.forEach((r, i) => { r.posizione = i > 0 && r.punti === righe[i - 1].punti ? righe[i - 1].posizione : i + 1 })
  return righe
}

export async function isSegnapunti(profiloId: string, coordinatore: boolean): Promise<boolean> {
  if (coordinatore) return true
  const { data } = await supabase.from('segnapunti').select('profilo_id').eq('profilo_id', profiloId).maybeSingle()
  return !!data
}

/** Tutti i punteggi di una fascia (a pagine da 1000) */
export async function caricaPunteggi(fasciaId: number): Promise<Punteggio[]> {
  const tutti: Punteggio[] = []
  for (let da = 0; ; da += 1000) {
    const { data, error } = await supabase.from('punteggi').select('*').eq('fascia_id', fasciaId).order('created_at', { ascending: false }).range(da, da + 999)
    if (error) throw error
    tutti.push(...((data as Punteggio[]) ?? []))
    if (!data || data.length < 1000) return tutti
  }
}
