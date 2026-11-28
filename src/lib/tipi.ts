export type Ruolo = 'utente' | 'coordinatore'
export type Tipo = 'animatore' | 'volontario'

export interface Fascia { id: number; nome: string; sede: 'Luino' | 'Creva'; colore: string; ordine: number; attiva: boolean }

export interface Profilo {
  id: string
  user_id: string | null
  nome: string
  cognome: string
  codice_fiscale: string | null
  email: string
  telefono: string | null
  foto_path: string | null
  tipo: Tipo
  fascia_id: number | null
  ruolo: Ruolo
  attivo: boolean
}

export interface Settimana {
  numero: number
  inizio: string
  fine: string
  scadenza_presenze: string
  verifica_apertura: string
  verifica_chiusura: string
}

export interface Ambito { id: number; nome: string; ordine: number; attivo: boolean }

export interface VoceRubrica {
  id: string
  ambito_id: number
  nome: string
  ruolo: string | null
  telefono: string | null
  ordine: number
  foto_path: string | null
}

export interface Programma {
  id: string
  settimana: number
  fascia_id: number | null
  giorno: string
  ora_inizio: string | null
  ora_fine: string | null
  attivita: string
  luogo: string | null
  note: string | null
  updated_at: string
}

export const SEDI = { Luino: 'Oratorio San Luigi, Luino', Creva: 'Oratorio di Creva' } as const
