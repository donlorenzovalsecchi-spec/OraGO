import type { Settimana } from './tipi'

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', ...opts })

/** Data di oggi (fuso italiano) in formato AAAA-MM-GG */
export function oggiISO(d = new Date()): string {
  return fmt({ year: 'numeric', month: '2-digit', day: '2-digit' }).format(d).split('/').reverse().join('-')
}

export function dataEstesa(iso: string): string {
  return fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso + 'T12:00:00'))
}

export function giornoBreve(iso: string): string {
  return fmt({ weekday: 'short', day: 'numeric' }).format(new Date(iso + 'T12:00:00'))
}

export function dataOra(ts: string): string {
  return fmt({ day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(ts))
}

export function ora(t: string | null): string {
  return t ? t.slice(0, 5) : ''
}

/** Giorni feriali (lun–ven) di una settimana dell'oratorio */
export function giorniSettimana(s: Settimana): string[] {
  const out: string[] = []
  const d = new Date(s.inizio + 'T12:00:00Z')
  const fine = new Date(s.fine + 'T12:00:00Z')
  while (d <= fine) {
    const g = d.getUTCDay()
    if (g >= 1 && g <= 5) out.push(d.toISOString().slice(0, 10))
    d.setUTCDate(d.getUTCDate() + 1)
  }
  return out
}

/** "Giorno n di 23" sull'intero calendario; null fuori dal periodo */
export function numeroGiorno(settimane: Settimana[], iso: string): { n: number; totale: number } | null {
  const tutti = settimane.slice().sort((a, b) => a.numero - b.numero).flatMap(giorniSettimana)
  const i = tutti.indexOf(iso)
  return i >= 0 ? { n: i + 1, totale: tutti.length } : null
}

export function settimanaDi(settimane: Settimana[], iso: string): Settimana | undefined {
  return settimane.find((s) => iso >= s.inizio && iso <= s.fine)
}

/** Settimana da mostrare: quella in corso, altrimenti la prossima, altrimenti l'ultima */
export function settimanaCorrente(settimane: Settimana[], iso = oggiISO()): Settimana | undefined {
  const ord = settimane.slice().sort((a, b) => a.numero - b.numero)
  return settimanaDi(ord, iso) ?? ord.find((s) => s.inizio > iso) ?? ord[ord.length - 1]
}

/** Prima settimana con la scadenza presenze non ancora passata */
export function settimanaDaConfermare(settimane: Settimana[], adesso = new Date()): Settimana | undefined {
  return settimane.slice().sort((a, b) => a.numero - b.numero).find((s) => new Date(s.scadenza_presenze) >= adesso)
}

/** Giorno della settimana 1 = lunedì … 7 = domenica */
export function giornoDellaSettimana(iso: string): number {
  const g = new Date(iso + 'T12:00:00Z').getUTCDay()
  return g === 0 ? 7 : g
}

export function scadenzaTesto(ts: string): string {
  return fmt({ weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(ts))
}
