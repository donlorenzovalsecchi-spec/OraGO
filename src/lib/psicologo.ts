// Gioco dello psicologo: criteri segreti con cui il gruppo risponde alle domande dello «psicologo».
// Testi originali scritti per OraGO. Livello: 1 facile, 2 medio, 3 difficile.

export type Livello = 1 | 2 | 3
export interface Criterio { testo: string; livello: Livello; tipo: TipoCriterio }
export type TipoCriterio = 'Chi risponde' | 'Verità o bugia' | 'Come si risponde' | 'Gesti e segnali' | 'Dipende dalla domanda'

export const LIVELLI: Record<Livello, string> = { 1: 'Facile', 2: 'Medio', 3: 'Difficile' }
export const TIPI: TipoCriterio[] = ['Chi risponde', 'Verità o bugia', 'Come si risponde', 'Gesti e segnali', 'Dipende dalla domanda']

const c = (tipo: TipoCriterio, livello: Livello, testi: string[]): Criterio[] => testi.map((testo) => ({ testo, livello, tipo }))

export const CRITERI: Criterio[] = [
  // ---------- Chi risponde: si risponde come se si fosse un'altra persona ----------
  ...c('Chi risponde', 1, [
    'Ognuno risponde come se fosse la persona seduta alla sua destra.',
    'Ognuno risponde come se fosse la persona seduta alla sua sinistra.',
    'Tutti rispondono come se fossero lo psicologo.',
    'Tutti rispondono come se fossero il don.',
    'Ognuno risponde come se fosse la persona che ha di fronte.',
    'Tutti rispondono come se fossero un animatore responsabile scelto prima dal gruppo.',
    'Tutti rispondono come se avessero 5 anni.',
    'Tutti rispondono come se avessero 90 anni.',
  ]),
  ...c('Chi risponde', 2, [
    'Ognuno risponde come se fosse la persona due posti alla sua destra.',
    'Ognuno risponde come se fosse il proprio papà o la propria mamma.',
    'Tutti rispondono come se fossero un cane.',
    'Tutti rispondono come se fossero un gatto.',
    'Tutti rispondono come se fossero un supereroe a scelta.',
    'Ognuno risponde come se fosse la persona che ha risposto prima di lui.',
    'Tutti rispondono come se fossero un calciatore famoso.',
    'Tutti rispondono come se fossero il re o la regina di un castello.',
    'Tutti rispondono come se fossero un astronauta in viaggio nello spazio.',
    'Tutti rispondono come se fossero un pirata.',
    'Ognuno risponde come se fosse il proprio migliore amico.',
    'Tutti rispondono come se vivessero 100 anni fa.',
  ]),
  ...c('Chi risponde', 3, [
    'Ognuno risponde come se fosse la persona più alta del gruppo.',
    'Ognuno risponde come se fosse la persona più piccola di età del gruppo.',
    'Ognuno risponde come se fosse la prima persona che lo psicologo ha guardato dopo la domanda.',
    'Ognuno risponde come se fosse la persona che ha i capelli più simili ai suoi.',
    'Ognuno risponde come se fosse la persona con la maglietta dello stesso colore (se non c\'è, risponde per sé).',
    'Chi è seduto in un posto pari risponde come il vicino di destra, chi è in un posto dispari come quello di sinistra.',
    'Ognuno risponde come se fosse la persona che lo psicologo ha interrogato subito prima.',
    'Ognuno risponde come se fosse la persona il cui nome viene subito dopo il suo in ordine alfabetico.',
  ]),

  // ---------- Verità o bugia: chi dice il vero e chi mente ----------
  ...c('Verità o bugia', 1, [
    'Tutti mentono sempre.',
    'Tutti dicono sempre la verità, ma rispondono solo «forse».',
    'Si dice la verità solo se lo psicologo dice «per favore».',
    'Si mente se la domanda è fatta in piedi, si dice la verità se lo psicologo è seduto.',
  ]),
  ...c('Verità o bugia', 2, [
    'Chi ha qualcosa di blu addosso mente, gli altri dicono la verità.',
    'Chi ha le scarpe con i lacci dice la verità, gli altri mentono.',
    'Chi porta gli occhiali dice la verità, gli altri mentono.',
    'Si alternano: uno dice la verità, il successivo mente, e così via.',
    'Chi è seduto con le gambe incrociate mente.',
    'Chi ha i capelli legati mente, gli altri dicono la verità.',
    'Si mente se lo psicologo fa la domanda guardando negli occhi.',
    'Si dice la verità solo alle domande che iniziano con «Ti piace».',
    'Chi ha le maniche corte dice la verità, chi le ha lunghe mente.',
    'Si mente solo se la domanda contiene un numero.',
    'Si dice la verità solo se lo psicologo chiama per nome chi deve rispondere.',
    'Chi ha l\'orologio mente, gli altri dicono la verità.',
  ]),
  ...c('Verità o bugia', 3, [
    'Si mente se la domanda ha più di cinque parole, si dice la verità se ne ha cinque o meno.',
    'Si dice la verità alle domande pari (la seconda, la quarta…) e si mente a quelle dispari.',
    'Si mente se lo psicologo ha le mani in tasca o dietro la schiena.',
    'Si mente se la domanda inizia con la stessa lettera del nome di chi risponde.',
    'Si dice la verità solo se la domanda contiene la parola «tu».',
    'Si mente se lo psicologo sorride mentre fa la domanda.',
    'Chi ha un nome che finisce per «a» dice la verità, gli altri mentono.',
    'Si mente se la risposta vera sarebbe «sì», si dice la verità se sarebbe «no».',
    'Si dice la verità solo dopo che lo psicologo si è grattato o toccato i capelli.',
    'Mente chi è seduto alla destra di chi ha appena detto la verità.',
  ]),

  // ---------- Come si risponde: la forma della risposta ----------
  ...c('Come si risponde', 1, [
    'Ogni risposta inizia con «Allora…».',
    'Ogni risposta finisce con «capito?».',
    'Si risponde sempre sussurrando.',
    'Si risponde sempre cantando.',
    'Si risponde sempre con la voce da robot.',
    'Prima di rispondere si dice il nome dello psicologo.',
    'Si risponde sempre ridendo.',
    'Ogni risposta finisce con «e basta!».',
  ]),
  ...c('Come si risponde', 2, [
    'Le risposte hanno sempre esattamente tre parole.',
    'Ogni risposta contiene un colore.',
    'Ogni risposta contiene un animale.',
    'Ogni risposta contiene un numero.',
    'Si risponde ripetendo l\'ultima parola della domanda e poi la risposta.',
    'Ogni risposta contiene un cibo.',
    'Si risponde sempre con una domanda, poi si dà la risposta vera.',
    'Ogni risposta contiene il nome di una città.',
    'Ogni risposta contiene la parola «oratorio».',
    'Si risponde sempre parlando di sé in terza persona («Marco pensa che…»).',
    'Ogni risposta contiene il nome di un altro del gruppo.',
    'Ogni risposta ha una rima con la domanda.',
  ]),
  ...c('Come si risponde', 3, [
    'Ogni risposta inizia con la stessa lettera del nome di chi risponde.',
    'Ogni risposta inizia con l\'ultima lettera della domanda.',
    'Ogni risposta ha una parola in più di quella data dalla persona prima.',
    'Ogni risposta contiene una parola che inizia con la lettera «M».',
    'Ogni risposta ha tante parole quante sono le lettere del nome di chi risponde (anche a costo di allungarla).',
    'Ogni risposta contiene una parola della risposta data subito prima.',
    'Ogni risposta contiene un giorno della settimana.',
    'Ogni risposta contiene una parte del corpo.',
  ]),

  // ---------- Gesti e segnali ----------
  ...c('Gesti e segnali', 1, [
    'Prima di rispondere ci si gratta il naso.',
    'Si risponde con le braccia incrociate.',
    'Prima di rispondere si batte una volta le mani.',
    'Si risponde con una mano alzata.',
    'Prima di rispondere si fa l\'occhiolino.',
    'Si risponde guardando il soffitto.',
    'Prima di rispondere ci si alza in piedi e poi ci si siede.',
    'Si risponde tenendo un dito sul mento.',
  ]),
  ...c('Gesti e segnali', 2, [
    'Si risponde solo dopo che lo psicologo ha battuto le ciglia.',
    'Mentre si risponde si guarda la persona a destra.',
    'Prima di rispondere ci si sistema i capelli.',
    'Si risponde dopo aver contato in silenzio fino a tre.',
    'Si risponde imitando la posizione dello psicologo.',
    'Mentre si risponde si tocca qualcosa di rosso (se non c\'è, si tocca il pavimento).',
    'Ognuno risponde solo se lo psicologo lo indica con la mano, altrimenti risponde il vicino di destra.',
    'Si risponde dopo che tutto il gruppo ha tossito una volta.',
  ]),
  ...c('Gesti e segnali', 3, [
    'Risponde sempre la persona alla destra di quella interrogata, mentre quella interrogata fa solo finta di pensare.',
    'Si risponde solo se lo psicologo ha le braccia lungo il corpo; altrimenti si resta in silenzio.',
    'Quando lo psicologo si muove, tutti cambiano posto prima di rispondere.',
    'Chi risponde copia sempre il gesto che lo psicologo ha fatto con le mani durante la domanda.',
    'Si risponde con tanti battiti di mani prima quante sono le parole della risposta.',
    'Si risponde solo dopo che lo psicologo ha pronunciato la lettera «S».',
  ]),

  // ---------- Dipende dalla domanda ----------
  ...c('Dipende dalla domanda', 2, [
    'Se la domanda inizia con una vocale si risponde «sì», se inizia con una consonante si risponde «no».',
    'Se la domanda contiene un colore si risponde «no», altrimenti «sì».',
    'Se la domanda riguarda il cibo si mente, altrimenti si dice la verità.',
    'Se la domanda riguarda la scuola si risponde come se si fosse in vacanza.',
    'Se la domanda è sui gusti (ti piace…?) si risponde come il vicino di destra.',
    'Se la domanda contiene «perché», la risposta inizia con «Perché sì».',
    'Alle domande sul tempo libero si risponde parlando di sport, a tutte le altre normalmente.',
  ]),
  ...c('Dipende dalla domanda', 3, [
    'Se la domanda ha un numero pari di parole si risponde «sì», se dispari «no».',
    'Se la domanda finisce con una vocale si dice la verità, se finisce con una consonante si mente.',
    'Se nella domanda c\'è la lettera «R» si mente.',
    'Si risponde come se la domanda fosse stata fatta alla persona di fronte.',
    'Si risponde sempre alla domanda precedente, non a quella appena fatta.',
    'Se la domanda è fatta a chi ha le scarpe da ginnastica, risponde al suo posto il vicino di sinistra.',
  ]),
]

/** Indice casuale con il generatore del telefono */
export function pescaIndice(n: number): number {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0] % n
}
