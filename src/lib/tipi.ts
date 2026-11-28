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

export interface FasciaOraria { id: number; nome: string; ordine: number; attiva: boolean }
export interface Servizio { id: number; nome: string; ordine: number; attivo: boolean }
export type Sede = 'Luino' | 'Creva'

export interface Presenza { id: string; profilo_id: string; giorno: string; fascia_oraria_id: number }
export interface Conferma { profilo_id: string; settimana: number; confermata_il: string }

export interface Laboratorio {
  id: string
  nome: string
  sede: Sede
  giorni: number[]
  ora_inizio: string | null
  ora_fine: string | null
  luogo: string | null
  responsabile: string | null
  materiale: string | null
  attivo: boolean
}

export interface Turno { id: string; giorno: string; sede: Sede; servizio_id: number; fascia_oraria_id: number; profilo_id: string }
export interface NomeProfilo { id: string; nome: string; cognome: string }

export const GIORNI_SETTIMANA = ['', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì'] as const

export type Gravita = 'informazione' | 'attenzione' | 'urgente'
export interface Categoria { id: number; nome: string; solo_adulti: boolean; ordine: number; attiva: boolean }
export interface Segnalazione {
  id: string
  autore_id: string
  giorno: string
  categoria_id: number
  gravita: Gravita
  fascia_id: number | null
  sede: Sede | null
  squadra: string | null
  testo: string
  stato: 'nuova' | 'gestita'
  nota_coordinatore: string | null
  gestita_il: string | null
  created_at: string
}
export const GRAVITA: Record<Gravita, string> = { informazione: 'Informazione', attenzione: 'Attenzione', urgente: 'Urgente' }

export interface Domanda { id: string; testo: string; tipo: 'voto' | 'aperta' | 'scelta'; opzioni?: string[] }
export interface Questionario {
  id: string
  tipo: 'settimanale' | 'finale'
  settimana: number | null
  titolo: string
  domande: Domanda[]
  apertura: string | null
  chiusura: string
}
export interface ValoreRisposta { voto?: number; commento?: string; testo?: string; scelta?: string }
export interface Risposta { id: string; questionario_id: string; profilo_id: string; risposte: Record<string, ValoreRisposta>; updated_at: string }

export type Destinatari = 'tutti' | 'animatori' | 'volontari' | 'coordinatori'
export interface Notifica {
  id: string
  autore_id: string | null
  titolo: string
  testo: string
  link: string | null
  destinatari: Destinatari
  fascia_id: number | null
  dispositivi_raggiunti: number
  created_at: string
}

export const TAGLIE = ['S', 'M', 'L', 'XL', 'XXL'] as const
export type Taglia = (typeof TAGLIE)[number]
export interface Anagrafica {
  profilo_id: string
  data_nascita: string
  residenza: string
  emergenza_nome: string
  emergenza_telefono: string
  scuola: string | null
  classe: string | null
  sport: string | null
  hobby: string | null
  punti_forza: string | null
  fragilita: string | null
  note_coordinatori: string | null
  taglia_maglia: Taglia | null
  taglia_pantaloncini: Taglia | null
  completata_il: string
  updated_at: string
}
export interface Disponibilita { profilo_id: string; settimana: number; fascia_oraria_id: number }
export interface Squadra { id: number; nome: string; colore: string; fascia_id: number | null; ordine: number; attiva: boolean }
export interface SquadraAnimatore { squadra_id: number; profilo_id: string }
