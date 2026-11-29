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

export interface FasciaOraria { id: number; nome: string; ordine: number; attiva: boolean; ora_inizio: string | null; ora_fine: string | null }
/** sedi: oratori in cui si fa (due = sdoppiato); posti: persone per oratorio; fasce_orarie: vuoto = tutte */
export interface Servizio { id: number; nome: string; ordine: number; attivo: boolean; sedi: Sede[]; posti: number; fasce_orarie: number[] }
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

export interface Turno { id: string; giorno: string; sede: Sede; servizio_id: number; fascia_oraria_id: number; profilo_id: string; automatico: boolean }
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
  strumento: string | null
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

export interface Campo { id: number; nome: string; sede: Sede; ordine: number; attivo: boolean }
export interface TipoGioco { id: number; nome: string; punti: number[]; ordine: number }
export interface SlotGioco { id: string; giorno: string; ora_inizio: string; ora_fine: string; fascia_id: number | null; tipo_gioco_id: number | null; note: string | null }
export type PerCompito = 'gioco' | 'squadra'
export interface Compito { compito: string; quanti: number; per: PerCompito }
export type StatoGioco = 'proposto' | 'approvato' | 'rifiutato'
export interface Gioco {
  id: string
  slot_id: string
  proponente_id: string | null
  nome: string
  fascia_id: number
  tipo_gioco_id: number
  campo_id: number | null
  /** Orario dentro lo slot: vuoto = tutto lo slot */
  ora_inizio: string | null
  ora_fine: string | null
  regole: string
  vittoria: string
  spiegatore_id: string | null
  compiti: Compito[]
  materiale: string | null
  stato: StatoGioco
  nota_coordinatore: string | null
  created_at: string
}
export interface Punteggio {
  id: string
  risultato_id: string
  fascia_id: number
  squadra_id: number
  giorno: string
  gioco_id: string | null
  nome_gioco: string
  tipo_gioco_id: number | null
  posizione: number | null
  punti: number
  motivo: string | null
  inserito_da: string | null
  created_at: string
  annullato: boolean
  modificato_il: string | null
  modificato_da: string | null
  categoria: 'giochi' | 'buone_azioni'
}
export interface StoricoPunteggio {
  id: number
  punteggio_id: string
  azione: 'inserito' | 'modificato' | 'annullato' | 'ripristinato'
  punti_prima: number | null
  punti_dopo: number | null
  motivo: string | null
  autore_id: string | null
  il: string
}
export interface ContenutoHome {
  id: string
  titolo: string
  testo: string | null
  link: string | null
  fascia_id: number | null
  squadra_id: number | null
  /** Vuoto = tutti; altrimenti 'animatori' | 'volontari' | 'coordinatori' */
  ruoli: RuoloDestinatario[]
  dal: string | null
  al: string | null
  ordine: number
  created_at: string
}
export type RuoloDestinatario = 'animatori' | 'volontari' | 'coordinatori'
export const RUOLI_DESTINATARI: { id: RuoloDestinatario; nome: string }[] = [
  { id: 'animatori', nome: 'Animatori' }, { id: 'volontari', nome: 'Volontari' }, { id: 'coordinatori', nome: 'Coordinatori' },
]
