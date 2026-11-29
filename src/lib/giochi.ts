import { supabase } from './supabase'
import type { Campo, Compito, Gioco, Punteggio, Settimana, Squadra, SlotGioco, TipoGioco } from './tipi'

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

/** Campi liberi per una fascia in un orario dello slot: la stessa fascia può condividere un campo,
 *  le altre fasce lo occupano solo negli orari che si sovrappongono (escluso il gioco che si sta modificando) */
export async function campiLiberi(campi: Campo[], opz: { slotId: string; fasciaId: number; inizio?: string | null; fine?: string | null; escludi?: string }): Promise<Set<number>> {
  const occupati = await Promise.all(campi.map((c) =>
    supabase.rpc('campo_occupato', {
      p_campo: c.id, p_slot: opz.slotId, p_fascia: opz.fasciaId,
      p_inizio: opz.inizio || null, p_fine: opz.fine || null, p_escludi: opz.escludi ?? null,
    }).then((r) => r.data === true)))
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

/** Punti extra, ogni settimana finita, alla squadra con più punti buone azioni (a pari merito a tutte) */
export const PREMIO_BUONE_AZIONI = 400

export interface RigaClassifica { squadra: Squadra; punti: number; posizione: number; giochi: number; premi: number }

const valido = (p: Punteggio) => !p.annullato
const somma = (lista: Punteggio[]) => lista.reduce((t, p) => t + p.punti, 0)

/** Posizioni con parimerito: a punti uguali stessa posizione, la successiva salta (1, 1, 3) */
function ordina<T extends { squadra: Squadra; punti: number; posizione: number }>(righe: T[]): T[] {
  righe.sort((a, b) => b.punti - a.punti || a.squadra.ordine - b.squadra.ordine || a.squadra.nome.localeCompare(b.squadra.nome))
  righe.forEach((r, i) => { r.posizione = i > 0 && r.punti === righe[i - 1].punti ? righe[i - 1].posizione : i + 1 })
  return righe
}

/** Squadre vincitrici delle buone azioni in una settimana (vuoto se nessuno ha punti) */
export function vincitoriBuoneAzioni(squadre: Squadra[], punteggi: Punteggio[], s: Settimana): number[] {
  const tot = squadre.map((q) => ({ id: q.id, punti: somma(punteggi.filter((p) => valido(p) && p.categoria === 'buone_azioni' && p.squadra_id === q.id && p.giorno >= s.inizio && p.giorno <= s.fine)) }))
  const max = Math.max(0, ...tot.map((t) => t.punti))
  return max > 0 ? tot.filter((t) => t.punti === max).map((t) => t.id) : []
}

/** Settimane finite (il giorno dopo l'ultimo giorno della settimana) */
export const settimaneFinite = (settimane: Settimana[], adesso = Date.now()) =>
  settimane.filter((s) => adesso > Date.parse(s.fine + 'T23:59:59'))

/** Classifica generale: punti dei giochi + premi buone azioni delle settimane finite */
export function calcolaClassifica(squadre: Squadra[], punteggi: Punteggio[], settimane: Settimana[] = [], adesso = Date.now()): RigaClassifica[] {
  const finite = settimaneFinite(settimane, adesso)
  const vinte = finite.flatMap((s) => vincitoriBuoneAzioni(squadre, punteggi, s))
  return ordina(squadre.map((q) => {
    const mie = punteggi.filter((p) => valido(p) && p.categoria !== 'buone_azioni' && p.squadra_id === q.id)
    const premi = vinte.filter((id) => id === q.id).length
    return { squadra: q, punti: somma(mie) + premi * PREMIO_BUONE_AZIONI, giochi: mie.filter((p) => p.posizione !== null).length, premi, posizione: 0 }
  }))
}

/** Classifica delle buone azioni (solo i punti buone azioni, di tutta l'estate) */
export function classificaBuoneAzioni(squadre: Squadra[], punteggi: Punteggio[]) {
  return ordina(squadre.map((q) => ({ squadra: q, punti: somma(punteggi.filter((p) => valido(p) && p.categoria === 'buone_azioni' && p.squadra_id === q.id)), posizione: 0 })))
}

export async function isSegnapunti(profiloId: string, coordinatore: boolean): Promise<boolean> {
  if (coordinatore) return true
  const { data } = await supabase.from('segnapunti').select('profilo_id').eq('profilo_id', profiloId).maybeSingle()
  return !!data
}

/** Tutti i punteggi, di una fascia o di tutte (a pagine da 1000) */
export async function caricaPunteggi(fasciaId?: number): Promise<Punteggio[]> {
  const tutti: Punteggio[] = []
  for (let da = 0; ; da += 1000) {
    let q = supabase.from('punteggi').select('*')
    if (fasciaId) q = q.eq('fascia_id', fasciaId)
    const { data, error } = await q.order('created_at', { ascending: false }).range(da, da + 999)
    if (error) throw error
    tutti.push(...((data as Punteggio[]) ?? []))
    if (!data || data.length < 1000) return tutti
  }
}

const chiaveNome = (nome: string) => nome.trim().toLowerCase()

/**
 * Squadre con lo stesso nome in fasce diverse (es. i Gialli di ogni fascia) diventano una squadra sola:
 * i punteggi vengono riportati sulla prima, così la classifica mostra il totale di tutte le fasce.
 */
export function unisciSquadre(squadre: Squadra[], punteggi: Punteggio[]): { squadre: Squadra[]; punteggi: Punteggio[] } {
  const prima = new Map<string, Squadra>()
  for (const s of [...squadre].sort((a, b) => a.ordine - b.ordine || a.id - b.id)) {
    if (!prima.has(chiaveNome(s.nome))) prima.set(chiaveNome(s.nome), { ...s, fascia_id: null })
  }
  const verso = new Map(squadre.map((s) => [s.id, prima.get(chiaveNome(s.nome))!.id]))
  return {
    squadre: [...prima.values()],
    punteggi: punteggi.filter((p) => verso.has(p.squadra_id)).map((p) => ({ ...p, squadra_id: verso.get(p.squadra_id)! })),
  }
}
