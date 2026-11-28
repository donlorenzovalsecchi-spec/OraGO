// Archivi per gli animatori: giochi, domande per quiz al volo, prove "tappabuchi".
// Una sola configurazione descrive i campi: serve alle pagine di consultazione,
// alla gestione del coordinatore e all'import/export CSV.
import { supabase } from './supabase'

export type NomeArchivio = 'archivio_giochi' | 'domande_quiz' | 'prove_rapide'

export interface Campo {
  chiave: string
  etichetta: string
  tipo: 'testo' | 'lungo' | 'numero' | 'scelta'
  opzioni?: { valore: string; nome: string }[]
  obbligatorio?: boolean
  min?: number
  max?: number
  suggerimenti?: string[]
}

export interface Archivio {
  tabella: NomeArchivio
  nome: string
  singolare: string
  titolo: string
  campi: Campo[]
  ordine: string
}

const ETA: Campo[] = [
  { chiave: 'eta_min', etichetta: 'Età da', tipo: 'numero', obbligatorio: true, min: 3, max: 99 },
  { chiave: 'eta_max', etichetta: 'Età fino a', tipo: 'numero', obbligatorio: true, min: 3, max: 99 },
]

export const ARCHIVI: Record<NomeArchivio, Archivio> = {
  archivio_giochi: {
    tabella: 'archivio_giochi', nome: 'Giochi', singolare: 'gioco', titolo: 'nome', ordine: 'nome',
    campi: [
      { chiave: 'nome', etichetta: 'Nome', tipo: 'testo', obbligatorio: true },
      { chiave: 'tipologia', etichetta: 'Tipologia', tipo: 'testo', obbligatorio: true,
        suggerimenti: ['Movimento', 'Palla', 'Staffetta', 'Grande gioco', 'Acqua', 'Tranquillo', 'Collaborazione', 'Creatività', 'Precisione', 'Squadre', 'Musicale', 'Forza'] },
      ...ETA,
      { chiave: 'giocatori', etichetta: 'Giocatori', tipo: 'testo' },
      { chiave: 'durata_min', etichetta: 'Durata (minuti)', tipo: 'numero', min: 1, max: 240 },
      { chiave: 'luogo', etichetta: 'Dove', tipo: 'scelta', obbligatorio: true,
        opzioni: [{ valore: 'aperto', nome: 'All\'aperto' }, { valore: 'chiuso', nome: 'Al chiuso' }, { valore: 'entrambi', nome: 'Dentro e fuori' }] },
      { chiave: 'regole', etichetta: 'Regole', tipo: 'lungo', obbligatorio: true },
      { chiave: 'vittoria', etichetta: 'Come si vince', tipo: 'lungo' },
      { chiave: 'materiale', etichetta: 'Materiale', tipo: 'lungo' },
      { chiave: 'fonte', etichetta: 'Fonte (sito, libro, autore)', tipo: 'testo' },
    ],
  },
  domande_quiz: {
    tabella: 'domande_quiz', nome: 'Domande per quiz', singolare: 'domanda', titolo: 'domanda', ordine: 'categoria',
    campi: [
      { chiave: 'domanda', etichetta: 'Domanda', tipo: 'lungo', obbligatorio: true },
      { chiave: 'risposta', etichetta: 'Risposta', tipo: 'testo', obbligatorio: true },
      { chiave: 'categoria', etichetta: 'Categoria', tipo: 'testo', obbligatorio: true,
        suggerimenti: ['Animali e natura', 'Geografia', 'Scienza e corpo umano', 'Storia', 'Bibbia e santi', 'Matematica', 'Lingua italiana', 'Sport', 'Arte e musica', 'Indovinelli'] },
      ...ETA,
    ],
  },
  prove_rapide: {
    tabella: 'prove_rapide', nome: 'Prove tappabuchi', singolare: 'prova', titolo: 'titolo', ordine: 'tipo',
    campi: [
      { chiave: 'titolo', etichetta: 'Titolo', tipo: 'testo', obbligatorio: true },
      { chiave: 'tipo', etichetta: 'Tipo', tipo: 'testo', obbligatorio: true,
        suggerimenti: ['Intelligenza', 'Memoria', 'Atletica', 'Coordinazione', 'Musicale', 'Creatività', 'Collaborazione', 'Attenzione'] },
      { chiave: 'per', etichetta: 'Per', tipo: 'scelta', obbligatorio: true,
        opzioni: [{ valore: 'singoli', nome: 'Singoli' }, { valore: 'gruppetti', nome: 'Gruppetti' }, { valore: 'entrambi', nome: 'Singoli o gruppetti' }] },
      { chiave: 'durata_min', etichetta: 'Durata (minuti, max 5)', tipo: 'numero', obbligatorio: true, min: 1, max: 5 },
      ...ETA,
      { chiave: 'descrizione', etichetta: 'Come si fa', tipo: 'lungo', obbligatorio: true },
      { chiave: 'materiale', etichetta: 'Materiale', tipo: 'testo' },
    ],
  },
}

export type Voce = Record<string, string | number | boolean | null> & { id: string; attivo: boolean; eta_min: number; eta_max: number }

/** Fasce d'età per i filtri (in linea con le fasce dell'oratorio) */
export const FASCE_ETA = [
  { id: '', nome: 'Tutte le età', min: 0, max: 99 },
  { id: '6-7', nome: '6–7 anni', min: 6, max: 7 },
  { id: '8-10', nome: '8–10 anni', min: 8, max: 10 },
  { id: '11-14', nome: '11–14 anni', min: 11, max: 14 },
]
export const adattaEta = (v: { eta_min: number; eta_max: number }, fascia: string) => {
  const f = FASCE_ETA.find((x) => x.id === fascia)
  return !f || !f.id || (v.eta_min <= f.max && v.eta_max >= f.min)
}
export const testoEta = (v: { eta_min: number; eta_max: number }) => (v.eta_max >= 99 ? `dai ${v.eta_min} anni` : `${v.eta_min}–${v.eta_max} anni`)

/** Tutte le voci di un archivio (a pagine da 1000) */
export async function caricaArchivio(tabella: NomeArchivio): Promise<Voce[]> {
  const tutte: Voce[] = []
  for (let da = 0; ; da += 1000) {
    const { data, error } = await supabase.from(tabella).select('*').order(ARCHIVI[tabella].ordine).order('created_at').range(da, da + 999)
    if (error) throw error
    tutte.push(...((data as Voce[]) ?? []))
    if (!data || data.length < 1000) return tutte
  }
}

/** Testo normalizzato per la ricerca (senza accenti, minuscolo) */
export const perRicerca = (s: unknown) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
export const cerca = (v: Voce, campi: string[], q: string) => {
  const parole = perRicerca(q).split(/\s+/).filter(Boolean)
  if (!parole.length) return true
  const testo = campi.map((c) => perRicerca(v[c])).join(' ')
  return parole.every((p) => testo.includes(p))
}

/** Valori distinti di un campo (per i filtri a bottoni) */
export const valori = (voci: Voce[], campo: string) => [...new Set(voci.map((v) => String(v[campo] ?? '')).filter(Boolean))].sort((a, b) => a.localeCompare(b))

/** Chiave CSV di un campo: come la normalizza leggiFile() (solo lettere minuscole) */
export const chiaveCsv = (k: string) => k.toLowerCase().replace(/[^a-z]/g, '')

/** Converte le righe CSV lette in voci da inserire, con gli errori per riga */
export function validaCsv(a: Archivio, righe: Record<string, string>[]) {
  return righe.map((r, i) => {
    const voce: Record<string, string | number | null> = {}
    const errori: string[] = []
    for (const c of a.campi) {
      const grezzo = (r[chiaveCsv(c.chiave)] ?? r[chiaveCsv(c.etichetta)] ?? '').trim()
      if (!grezzo) {
        if (c.obbligatorio && c.tipo !== 'numero') errori.push(`manca ${c.etichetta.toLowerCase()}`)
        voce[c.chiave] = null
        continue
      }
      if (c.tipo === 'numero') {
        const n = Number(grezzo.replace(',', '.'))
        if (!Number.isInteger(n) || (c.min !== undefined && n < c.min) || (c.max !== undefined && n > c.max)) errori.push(`${c.etichetta.toLowerCase()} non valido`)
        voce[c.chiave] = n
      } else if (c.tipo === 'scelta') {
        const o = c.opzioni!.find((x) => perRicerca(x.valore) === perRicerca(grezzo) || perRicerca(x.nome) === perRicerca(grezzo))
        if (!o) errori.push(`${c.etichetta.toLowerCase()}: usa ${c.opzioni!.map((x) => x.valore).join(', ')}`)
        voce[c.chiave] = o?.valore ?? null
      } else voce[c.chiave] = grezzo
    }
    // Età mancanti: tutte le fasce dell'oratorio
    voce.eta_min ??= 6
    voce.eta_max ??= 14
    if (a.tabella === 'prove_rapide') voce.durata_min ??= 3
    if (Number(voce.eta_max) < Number(voce.eta_min)) errori.push('età: «fino a» è minore di «da»')
    return { riga: i + 2, voce, errori }
  })
}

/** Campi della proposta copiati da un gioco dell'archivio */
export const daArchivio = (v: Voce) => ({
  nome: String(v.nome ?? ''),
  regole: [v.regole, v.giocatori ? `Giocatori: ${v.giocatori}.` : null, v.durata_min ? `Durata: circa ${v.durata_min} minuti.` : null].filter(Boolean).join('\n\n'),
  vittoria: String(v.vittoria ?? ''),
  materiale: String(v.materiale ?? ''),
})

