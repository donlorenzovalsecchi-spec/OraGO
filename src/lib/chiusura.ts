// Fase 6 – Chiusura: export finale e cancellazione dei dati personali.
import { supabase } from './supabase'
import { dataIt, scaricaCsv } from './esporta'
import type { Fascia, FasciaOraria, Profilo, Questionario, Risposta } from './tipi'

/** Data entro cui cancellare i dati personali (BRIEF › Privacy) */
export const DATA_CANCELLAZIONE = '2027-09-30'

/** Legge tutte le righe di una tabella a pagine da 1000 (limite di Supabase) */
async function tutte<T>(tabella: string, colonne = '*', ordine = 'id'): Promise<T[]> {
  const risultato: T[] = []
  for (let da = 0; ; da += 1000) {
    const { data, error } = await supabase.from(tabella).select(colonne).order(ordine).range(da, da + 999)
    if (error) throw error
    risultato.push(...((data ?? []) as T[]))
    if (!data || data.length < 1000) return risultato
  }
}

const giornoSett = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'long' })

/** Presenze con nome e cognome: una riga per persona, giorno e fascia oraria */
export async function esportaPresenze(fasce: Fascia[], fasceOrarie: FasciaOraria[]) {
  const [profili, presenze] = await Promise.all([
    tutte<Profilo>('profili', 'id, nome, cognome, tipo, fascia_id'),
    tutte<{ profilo_id: string; giorno: string; fascia_oraria_id: number }>('presenze', 'id, profilo_id, giorno, fascia_oraria_id'),
  ])
  const p = new Map(profili.map((x) => [x.id, x]))
  const righe = presenze
    .map((r) => ({ r, persona: p.get(r.profilo_id) }))
    .sort((a, b) => (a.persona?.cognome ?? '').localeCompare(b.persona?.cognome ?? '') || a.r.giorno.localeCompare(b.r.giorno))
    .map(({ r, persona }) => [
      persona?.cognome, persona?.nome, persona?.tipo === 'volontario' ? 'Volontario' : 'Animatore',
      fasce.find((f) => f.id === persona?.fascia_id)?.nome ?? '',
      dataIt(r.giorno), giornoSett(r.giorno),
      fasceOrarie.find((f) => f.id === r.fascia_oraria_id)?.nome ?? '',
    ])
  scaricaCsv('orago-presenze-2027.csv', [['Cognome', 'Nome', 'Tipo', 'Fascia', 'Giorno', 'Giorno della settimana', 'Fascia oraria'], ...righe])
  return righe.length
}

/** Totale delle presenze per persona (utile per attestati e crediti formativi) */
export async function esportaTotaliPresenze(fasce: Fascia[]) {
  const [profili, presenze] = await Promise.all([
    tutte<Profilo>('profili', 'id, nome, cognome, tipo, fascia_id'),
    tutte<{ profilo_id: string; giorno: string }>('presenze', 'id, profilo_id, giorno'),
  ])
  const conta = new Map<string, { turni: number; giorni: Set<string> }>()
  for (const r of presenze) {
    const c = conta.get(r.profilo_id) ?? { turni: 0, giorni: new Set() }
    c.turni++
    c.giorni.add(r.giorno)
    conta.set(r.profilo_id, c)
  }
  const righe = profili
    .sort((a, b) => a.cognome.localeCompare(b.cognome) || a.nome.localeCompare(b.nome))
    .map((x) => [x.cognome, x.nome, x.tipo === 'volontario' ? 'Volontario' : 'Animatore',
      fasce.find((f) => f.id === x.fascia_id)?.nome ?? '', conta.get(x.id)?.giorni.size ?? 0, conta.get(x.id)?.turni ?? 0])
  scaricaCsv('orago-totali-presenze-2027.csv', [['Cognome', 'Nome', 'Tipo', 'Fascia', 'Giorni di presenza', 'Fasce orarie di presenza'], ...righe])
  return righe.length
}

/** Risposte alle verifiche SENZA nomi: una riga per risposta e domanda */
export async function esportaVerifiche(fasce: Fascia[]) {
  const [questionari, risposte, profili] = await Promise.all([
    tutte<Questionario>('questionari', '*'),
    tutte<Risposta>('risposte', '*'),
    tutte<Profilo>('profili', 'id, tipo, fascia_id'),
  ])
  const p = new Map(profili.map((x) => [x.id, x]))
  const q = new Map(questionari.map((x) => [x.id, x]))
  const righe: (string | number)[][] = []
  // Numero anonimo per risposta, così si leggono insieme le risposte della stessa persona
  risposte.forEach((r, i) => {
    const quest = q.get(r.questionario_id)
    const persona = p.get(r.profilo_id)
    if (!quest) return
    for (const d of quest.domande) {
      const v = r.risposte[d.id]
      if (!v) continue
      righe.push([
        quest.titolo, quest.settimana ?? 'Finale', i + 1,
        persona?.tipo === 'volontario' ? 'Volontario' : 'Animatore',
        fasce.find((f) => f.id === persona?.fascia_id)?.nome ?? '',
        d.testo, v.voto ?? '', v.scelta ?? '', v.testo ?? v.commento ?? '',
      ])
    }
  })
  righe.sort((a, b) => String(a[1]).localeCompare(String(b[1]), 'it', { numeric: true }) || Number(a[2]) - Number(b[2]))
  scaricaCsv('orago-verifiche-2027.csv', [['Questionario', 'Settimana', 'Risposta n.', 'Tipo', 'Fascia', 'Domanda', 'Voto (1-5)', 'Scelta', 'Testo o commento'], ...righe])
  return righe.length
}

/** Cancella tutte le foto del bucket privato (il database non può farlo da solo) */
export async function cancellaFoto(): Promise<number> {
  let totale = 0
  for (;;) {
    const { data, error } = await supabase.storage.from('foto').list('', { limit: 100 })
    if (error) throw error
    const nomi = (data ?? []).map((f) => f.name).filter((n) => n && n !== '.emptyFolderPlaceholder')
    if (!nomi.length) return totale
    const { error: e2 } = await supabase.storage.from('foto').remove(nomi)
    if (e2) throw e2
    totale += nomi.length
  }
}

export async function contaFoto(): Promise<number> {
  const { data } = await supabase.storage.from('foto').list('', { limit: 1000 })
  return (data ?? []).filter((f) => f.name !== '.emptyFolderPlaceholder').length
}

export interface EsitoCancellazione { segnalazioni: number; risposte: number; presenze: number; turni: number; utenti: number }

export async function cancellaDati(conferma: string): Promise<EsitoCancellazione> {
  const { data, error } = await supabase.rpc('chiusura_cancella_dati', { conferma })
  if (error) throw error
  return data as EsitoCancellazione
}

/** Note riservate dei coordinatori, per la verifica personale con chi la vorrà fare */
export async function esportaNote() {
  const [note, profili] = await Promise.all([
    tutte<{ profilo_id: string; autore_id: string | null; testo: string; created_at: string }>('note_animatori', 'id, profilo_id, autore_id, testo, created_at'),
    tutte<Profilo>('profili', 'id, nome, cognome'),
  ])
  const p = new Map(profili.map((x) => [x.id, x]))
  const righe = note
    .sort((a, b) => (p.get(a.profilo_id)?.cognome ?? '').localeCompare(p.get(b.profilo_id)?.cognome ?? '') || a.created_at.localeCompare(b.created_at))
    .map((n) => [p.get(n.profilo_id)?.cognome, p.get(n.profilo_id)?.nome, dataIt(n.created_at.slice(0, 10)),
      n.autore_id ? `${p.get(n.autore_id)?.nome ?? ''} ${p.get(n.autore_id)?.cognome ?? ''}`.trim() : '', n.testo])
  scaricaCsv('orago-note-coordinatori-2027.csv', [['Cognome', 'Nome', 'Data', 'Scritta da', 'Nota'], ...righe])
  return righe.length
}

export interface EsitoAzzeramento { presenze: number; turni: number; giochi: number; punteggi: number }

export async function azzeraAttivita(conferma: string): Promise<EsitoAzzeramento> {
  const { data, error } = await supabase.rpc('chiusura_azzera_attivita', { conferma })
  if (error) throw error
  return data as EsitoAzzeramento
}
