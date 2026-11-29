import { Link } from 'react-router-dom'
import { BookOpen, Brain, Check, ChevronRight, Drama, Ear, Eye, Hand, HelpCircle, Lightbulb, Link2, Moon, Music, Music2, Palette, Puzzle, Type, UserSearch, Zap, type LucideIcon } from 'lucide-react'

type Gioco = { to: string; label: string; descrizione: string; icona: LucideIcon }
const g = (to: string, label: string, descrizione: string, icona: LucideIcon): Gioco => ({ to: `/info/animazione/${to}`, label, descrizione, icona })

const GRUPPI: { titolo: string; giochi: Gioco[] }[] = [
  {
    titolo: 'Ruoli segreti e misteri',
    giochi: [
      g('lupus', 'Lupus', 'Ruoli segreti passando il telefono e guida per il narratore', Moon),
      g('occhiolino', 'Assassino con l\'occhiolino', 'Un assassino, un detective e tanti occhiolini', Eye),
      g('infiltrato', 'L\'infiltrato', 'Tutti hanno la stessa parola, tranne uno', UserSearch),
      g('psicologo', 'Gioco dello psicologo', 'Scoprire il criterio segreto con cui il gruppo risponde', Brain),
      g('capo-orchestra', 'Capo d\'orchestra', 'Gesti da copiare e un investigatore da ingannare', Music),
    ],
  },
  {
    titolo: 'A squadre contro il tempo',
    giochi: [
      g('mimo', 'Mimo e telefono in fronte', 'Carte da mimare, spiegare o indovinare in fronte', Drama),
      g('parole-vietate', 'Parole vietate', 'Far indovinare senza dire cinque parole', Hand),
      g('disegna', 'Disegna e indovina', 'Uno disegna, la squadra indovina', Palette),
      g('canzoni', 'Indovina la canzone', 'Mimata, fischiettata o con «la la la»', Music2),
    ],
  },
  {
    titolo: 'Parole e fantasia',
    giochi: [
      g('nomi-cose-citta', 'Nomi, cose, città', 'La lettera, il tempo e i punti', Type),
      g('catena', 'Catena di parole', 'Una parola a testa, pochi secondi, chi sbaglia esce', Link2),
      g('storia', 'Storia a più voci', 'Personaggi, luoghi e imprevisti da raccontare insieme', BookOpen),
      g('venti-domande', 'Venti domande', 'Indovinare con sole risposte sì o no', HelpCircle),
    ],
  },
  {
    titolo: 'Domande, indovinelli e suoni',
    giochi: [
      g('quiz', 'Quiz al volo', 'Una domanda a caso per età e categoria', Lightbulb),
      g('indovinelli', 'Indovinelli e rebus', 'Indovinelli per età e rebus con le emoji', Puzzle),
      g('vero-falso', 'Vero o falso', 'Affermazioni curiose: tutti a correre dal lato giusto', Check),
      g('suoni', 'Ninna nanna dei suoni', 'Il telefono fa versi e rumori da indovinare', Ear),
    ],
  },
  {
    titolo: 'Per riempire i tempi morti',
    giochi: [g('tappabuchi', 'Prove tappabuchi', 'Prove veloci, al massimo 5 minuti', Zap)],
  },
]

/** Giochi rapidi: tutti i giochi da fare con un telefono, raccolti in una sola voce del menù Info */
export default function Animazione() {
  return (
    <>
      <h1>Giochi rapidi</h1>
      <p className="sotto">Giochi da fare in cerchio o a squadre con un solo telefono. Quasi tutti funzionano anche senza rete.</p>
      {GRUPPI.map(({ titolo, giochi }) => (
        <section key={titolo}>
          <h2>{titolo}</h2>
          <nav className="scheda" style={{ paddingTop: 0, paddingBottom: 0 }} aria-label={titolo}>
            {giochi.map(({ to, label, descrizione, icona: Icona }) => (
              <Link key={to} to={to} className="voce-menu">
                <Icona size={22} aria-hidden />
                <span className="cresce">{label}<br /><span className="sotto" style={{ fontWeight: 400 }}>{descrizione}</span></span>
                <ChevronRight size={20} aria-hidden />
              </Link>
            ))}
          </nav>
        </section>
      ))}
    </>
  )
}
