// Navigazione fra pagine: quali sono "annidate" e dove porta il tasto indietro.

/** Le cinque schede della barra in basso: da qui non serve il tasto indietro. */
export const SCHEDE = ['/', '/presenze', '/segnala', '/info', '/verifica']

export function isAnnidata(percorso: string) {
  return !SCHEDE.includes(percorso)
}

/** Pagina "genitore": /info/rubrica → /info, /coord/utenti → /coord, /profilo → / */
export function paginaGenitore(percorso: string) {
  if (percorso.startsWith('/info/giochi/')) return '/info/giochi'
  const pezzi = percorso.split('/').filter(Boolean)
  if (pezzi.length <= 1) return '/'
  return '/' + pezzi.slice(0, -1).join('/')
}

/** Titoli mostrati in testata nelle pagine annidate. */
const TITOLI: Record<string, string> = {
  '/avvisi': 'Avvisi',
  '/profilo': 'Il mio profilo',
  '/profilo/iscrizione': 'La mia iscrizione',
  '/coord/iscrizioni': 'Iscrizioni',
  '/coord/squadre': 'Squadre',
  '/come-installare': 'Come installare',
  '/info/programmi': 'Programmi',
  '/info/rubrica': 'Rubrica',
  '/info/laboratori': 'Laboratori',
  '/info/turni': 'Turni',
  '/info/giochi': 'Giochi',
  '/info/classifica': 'Classifica',
  '/info/classifica/risultato': 'Inserisci punteggi',
  '/info/cronometro': 'Cronometro',
  '/info/timer': 'Timer',
  '/info/dadi': 'Dadi',
  '/info/segnapunti': 'Segnapunti',
  '/info/sorteggio': 'Sorteggio',
  '/info/animazione': 'Giochi rapidi',
  '/info/animazione/quiz': 'Quiz al volo',
  '/info/animazione/tappabuchi': 'Prove tappabuchi',
  '/info/animazione/indovinelli': 'Indovinelli e rebus',
  '/info/animazione/disegna': 'Disegna e indovina',
  '/info/animazione/vero-falso': 'Vero o falso',
  '/info/animazione/suoni': 'Ninna nanna dei suoni',
  '/info/animazione/nomi-cose-citta': 'Nomi, cose, città',
  '/info/animazione/occhiolino': "Assassino con l'occhiolino",
  '/info/animazione/catena': 'Catena di parole',
  '/info/animazione/storia': 'Storia a più voci',
  '/info/animazione/canzoni': 'Indovina la canzone',
  '/info/animazione/psicologo': 'Gioco dello psicologo',
  '/info/animazione/lupus': 'Lupus',
  '/info/animazione/infiltrato': "L'infiltrato",
  '/info/animazione/mimo': 'Mimo',
  '/info/animazione/parole-vietate': 'Parole vietate',
  '/info/animazione/venti-domande': 'Venti domande',
  '/info/animazione/capo-orchestra': "Capo d'orchestra",
  '/coord/pensieri': 'Pensiero del giorno',
  '/info/archivio-giochi': 'Archivio giochi',
  '/coord/archivi': 'Archivi per animatori',
  '/coord/giochi': 'Gestione giochi',
  '/coord/classifica': 'Storico classifica',
  '/coord/home': 'Note in home',
  '/coord': 'Area coordinatore',
  '/coord/utenti': 'Utenti',
  '/coord/import': 'Importa utenti',
  '/coord/rubrica': 'Gestione rubrica',
  '/coord/programmi': 'Gestione programmi',
  '/coord/presenze': 'Griglia presenze',
  '/coord/laboratori': 'Gestione laboratori',
  '/coord/turni': 'Gestione turni',
  '/coord/liste': 'Liste',
  '/coord/segnalazioni': 'Segnalazioni',
  '/coord/verifiche': 'Verifiche',
  '/coord/notifiche': 'Invia notifiche',
  '/coord/condividi': "Condividi l'app",
  '/coord/chiusura': 'Chiusura',
}

export function titoloPagina(percorso: string) {
  if (percorso.startsWith('/info/giochi/proponi')) return 'Proponi un gioco'
  if (percorso.startsWith('/info/giochi/modifica')) return 'Modifica il gioco'
  return TITOLI[percorso] ?? 'OraGO'
}

/** Indice della voce corrente nella cronologia (lo salva React Router). */
export function indiceCronologia(): number {
  const stato = window.history.state as { idx?: number } | null
  return typeof stato?.idx === 'number' ? stato.idx : 0
}

/** App aperta dalla schermata Home su iPhone (senza il gesto indietro di Safari). */
export function isAppIOS() {
  const nav = navigator as Navigator & { standalone?: boolean }
  return nav.standalone === true
}
