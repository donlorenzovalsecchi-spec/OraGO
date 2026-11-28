import Papa from 'papaparse'
import { readSheet } from 'read-excel-file/browser'
import type { Fascia, Profilo, Tipo } from './tipi'

export interface RigaImport {
  riga: number
  nome: string
  cognome: string
  email: string
  codice_fiscale: string | null
  telefono: string | null
  tipo: Tipo
  fascia_id: number | null
  errori: string[]
  esistente: boolean
}

export const COLONNE = ['nome', 'cognome', 'email', 'codice_fiscale', 'telefono', 'tipo', 'fascia'] as const

const norm = (s: unknown) => String(s ?? '').trim()
const chiave = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '')

/** Legge un file .csv o .xlsx e restituisce le righe come oggetti con intestazioni normalizzate */
export async function leggiFile(file: File): Promise<Record<string, string>[]> {
  let tabella: string[][]
  if (/\.xlsx$/i.test(file.name)) {
    const righe = await readSheet(file)
    tabella = righe.map((r) => r.map((c) => (c instanceof Date ? c.toISOString().slice(0, 10) : norm(c))))
  } else {
    const testo = await file.text()
    tabella = Papa.parse<string[]>(testo, { skipEmptyLines: true, delimiter: '' }).data
  }
  const [intest, ...dati] = tabella
  if (!intest) return []
  const nomi = intest.map((h) => {
    const k = chiave(h)
    if (k.startsWith('codice') || k === 'cf') return 'codice_fiscale'
    if (k.startsWith('mail') || k === 'email') return 'email'
    if (k.startsWith('tel') || k.startsWith('cell')) return 'telefono'
    return k
  })
  return dati.map((r) => Object.fromEntries(nomi.map((n, i) => [n, norm(r[i])])))
}

/** Riconosce la fascia da testi come "1-2", "1ª–2ª elementare", "3-5", "medie" */
export function trovaFascia(testo: string, fasce: Fascia[]): number | null | undefined {
  const t = testo.toLowerCase()
  if (!t) return null
  const diretta = fasce.find((f) => f.nome.toLowerCase() === t)
  if (diretta) return diretta.id
  const ord = fasce.slice().sort((a, b) => a.ordine - b.ordine)
  if (t.includes('medi')) return ord[2]?.id
  if (/\b1|prima|^1/.test(t)) return ord[0]?.id
  if (/\b3|terza|^3/.test(t)) return ord[1]?.id
  return undefined
}

const CF = /^[A-Z0-9]{16}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validaRighe(righe: Record<string, string>[], fasce: Fascia[], esistenti: Profilo[]): RigaImport[] {
  const emailFile = new Map<string, number>()
  const cfFile = new Map<string, number>()
  const perEmail = new Map(esistenti.map((p) => [p.email, p]))
  const perCf = new Map(esistenti.filter((p) => p.codice_fiscale).map((p) => [p.codice_fiscale!, p]))

  return righe.map((r, i) => {
    const riga = i + 2 // riga 1 = intestazione
    const errori: string[] = []
    const email = norm(r.email).toLowerCase()
    const cf = norm(r.codice_fiscale).toUpperCase().replace(/\s/g, '') || null
    const fascia = trovaFascia(norm(r.fascia), fasce)
    if (!norm(r.nome)) errori.push('manca il nome')
    if (!norm(r.cognome)) errori.push('manca il cognome')
    if (!EMAIL.test(email)) errori.push('email non valida')
    if (cf && !CF.test(cf)) errori.push('codice fiscale non valido (16 caratteri)')
    if (fascia === undefined) errori.push(`fascia "${r.fascia}" non riconosciuta`)
    if (email && emailFile.has(email)) errori.push(`email ripetuta (riga ${emailFile.get(email)})`)
    if (cf && cfFile.has(cf)) errori.push(`codice fiscale ripetuto (riga ${cfFile.get(cf)})`)
    const giaEmail = perEmail.get(email)
    const giaCf = cf ? perCf.get(cf) : undefined
    if (giaCf && giaCf.email !== email) errori.push(`codice fiscale già usato da ${giaCf.nome} ${giaCf.cognome}`)
    if (email) emailFile.set(email, riga)
    if (cf) cfFile.set(cf, riga)
    const tipo: Tipo = chiave(r.tipo).startsWith('vol') ? 'volontario' : 'animatore'
    return {
      riga, errori, esistente: !!giaEmail,
      nome: norm(r.nome), cognome: norm(r.cognome), email, codice_fiscale: cf,
      telefono: norm(r.telefono) || null, tipo, fascia_id: fascia ?? null,
    }
  })
}

export function modelloCsv(): string {
  return COLONNE.join(';') + '\nMario;Rossi;mario.rossi@esempio.it;RSSMRA08A01E734X;3331234567;animatore;1-2\nAnna;Bianchi;anna.bianchi@esempio.it;;3337654321;volontario;medie\n'
}
