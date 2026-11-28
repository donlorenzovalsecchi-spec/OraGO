import type { FasciaOraria, Profilo, Sede, Servizio, Settimana } from './tipi'
import { giorniSettimana } from './date'

export interface RigaTurno {
  riga: number
  giorno: string
  sede: Sede | null
  servizio_id: number | null
  fascia_oraria_id: number | null
  profilo_id: string | null
  descrizione: string
  errori: string[]
}

export const COLONNE_TURNI = ['data', 'sede', 'servizio', 'fascia_oraria', 'email'] as const

const t = (s: unknown) => String(s ?? '').trim()

function leggiData(s: string): string | null {
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) return `${m[1]}-${m[2]}-${m[3]}`
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/)
  if (m) {
    const anno = m[3].length === 2 ? '20' + m[3] : m[3]
    return `${anno}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  }
  return null
}

function leggiSede(s: string): Sede | null {
  const x = s.toLowerCase()
  if (x.includes('creva')) return 'Creva'
  if (x.includes('luino') || x.includes('luigi')) return 'Luino'
  return null
}

export function validaTurni(righe: Record<string, string>[], ctx: { servizi: Servizio[]; fasceOrarie: FasciaOraria[]; profili: Profilo[]; settimane: Settimana[] }): RigaTurno[] {
  const giorniValidi = new Set(ctx.settimane.flatMap(giorniSettimana))
  const perEmail = new Map(ctx.profili.map((p) => [p.email, p]))
  const visti = new Map<string, number>()
  return righe.map((r, i) => {
    const riga = i + 2
    const errori: string[] = []
    const giorno = leggiData(t(r.data))
    const sede = leggiSede(t(r.sede))
    const servizio = ctx.servizi.find((s) => s.nome.toLowerCase() === t(r.servizio).toLowerCase())
    const fo = ctx.fasceOrarie.find((f) => f.nome.toLowerCase() === t(r.fasciaoraria ?? r.fascia ?? r.orario).toLowerCase())
    const email = t(r.email).toLowerCase()
    const p = perEmail.get(email)
    if (!giorno) errori.push(`data "${t(r.data)}" non valida (usa GG/MM/AAAA)`)
    else if (!giorniValidi.has(giorno)) errori.push('la data non è un giorno dell\'oratorio')
    if (!sede) errori.push(`sede "${t(r.sede)}" non riconosciuta (Luino o Creva)`)
    if (!servizio) errori.push(`servizio "${t(r.servizio)}" non presente in Liste`)
    if (!fo) errori.push(`fascia oraria "${t(r.fasciaoraria ?? '')}" non riconosciuta`)
    if (!p) errori.push(`nessuna persona con email "${email}"`)
    else if (!p.attivo) errori.push('persona disattivata')
    const chiave = [giorno, sede, servizio?.id, fo?.id, p?.id].join('|')
    if (!errori.length && visti.has(chiave)) errori.push(`riga ripetuta (riga ${visti.get(chiave)})`)
    visti.set(chiave, riga)
    return {
      riga, errori, giorno: giorno ?? '', sede, servizio_id: servizio?.id ?? null, fascia_oraria_id: fo?.id ?? null, profilo_id: p?.id ?? null,
      descrizione: [t(r.data), servizio?.nome ?? t(r.servizio), fo?.nome ?? '', p ? `${p.nome} ${p.cognome}` : email].filter(Boolean).join(' · '),
    }
  })
}

export function modelloTurniCsv(): string {
  return COLONNE_TURNI.join(';') + '\n14/06/2027;Luino;Accoglienza;Mattina;mario.rossi@esempio.it\n14/06/2027;Creva;Mensa;Pranzo;anna.bianchi@esempio.it\n'
}
