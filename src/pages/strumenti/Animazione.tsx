import { Brain, Drama, Hand, HelpCircle, Moon, Music, UserSearch, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

type Gioco = { to: string; label: string; descrizione: string; icona: LucideIcon }

const giochi: Gioco[] = [
  { to: '/info/animazione/lupus', label: 'Lupus', descrizione: 'Ruoli segreti passando il telefono e guida per il narratore', icona: Moon },
  { to: '/info/animazione/infiltrato', label: "L'infiltrato", descrizione: 'Tutti hanno la stessa parola, tranne uno', icona: UserSearch },
  { to: '/info/animazione/mimo', label: 'Mimo e telefono in fronte', descrizione: 'Carte a tempo da mimare, disegnare o spiegare, a squadre', icona: Drama },
  { to: '/info/animazione/parole-vietate', label: 'Parole vietate', descrizione: 'Far indovinare senza dire cinque parole', icona: Hand },
  { to: '/info/animazione/venti-domande', label: 'Venti domande', descrizione: 'Indovinare con sole risposte sì o no', icona: HelpCircle },
  { to: '/info/animazione/capo-orchestra', label: "Capo d'orchestra", descrizione: 'Gesti da copiare e un investigatore da ingannare', icona: Music },
  { to: '/info/animazione/psicologo', label: 'Gioco dello psicologo', descrizione: 'Scoprire il criterio segreto con cui il gruppo risponde', icona: Brain },
]

/** Raccolta dei giochi di animazione con il telefono, in una sola voce del menù Info */
export default function Animazione() {
  return (
    <>
      <h1>Strumenti di animazione</h1>
      <p className="sotto">Giochi da fare in cerchio o a squadre con un solo telefono. Funzionano anche senza rete.</p>
      <nav className="scheda" style={{ paddingTop: 0, paddingBottom: 0 }}>
        {giochi.map(({ to, label, descrizione, icona: Icona }) => (
          <Link key={to} to={to} className="voce-menu">
            <Icona size={22} aria-hidden />
            <span className="cresce">{label}<br /><span className="sotto" style={{ fontWeight: 400 }}>{descrizione}</span></span>
            <ChevronRight size={20} aria-hidden />
          </Link>
        ))}
      </nav>
    </>
  )
}
