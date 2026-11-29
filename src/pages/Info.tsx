import { Link } from 'react-router-dom'
import { BookOpen, BookUser, CalendarDays, ChevronRight, Dices, Hourglass, Lightbulb, ListOrdered, Palette, PartyPopper, Shuffle, Smartphone, Timer, Trophy, Users, Zap, type LucideIcon } from 'lucide-react'

type Voce = { to: string; label: string; icona: LucideIcon }

const voci: Voce[] = [
  { to: '/info/programmi', label: 'Programmi settimanali', icona: CalendarDays },
  { to: '/info/classifica', label: 'Classifica delle squadre', icona: Trophy },
  { to: '/info/giochi', label: 'Giochi: proponi e consulta', icona: Dices },
  { to: '/info/laboratori', label: 'Laboratori', icona: Palette },
  { to: '/info/turni', label: 'Turni di servizio', icona: Users },
  { to: '/info/rubrica', label: 'Rubrica dei responsabili', icona: BookUser },
  { to: '/come-installare', label: "Come installare l'app", icona: Smartphone },
]

const strumenti: Voce[] = [
  { to: '/info/cronometro', label: 'Cronometro', icona: Timer },
  { to: '/info/timer', label: 'Timer', icona: Hourglass },
  { to: '/info/dadi', label: 'Dadi', icona: Dices },
  { to: '/info/segnapunti', label: 'Segnapunti', icona: ListOrdered },
  { to: '/info/sorteggio', label: 'Sorteggio squadre', icona: Shuffle },
  { to: '/info/animazione', label: 'Strumenti di animazione', icona: PartyPopper },
  { to: '/info/archivio-giochi', label: 'Archivio giochi', icona: BookOpen },
  { to: '/info/quiz', label: 'Quiz al volo', icona: Lightbulb },
  { to: '/info/tappabuchi', label: 'Prove tappabuchi (max 5 minuti)', icona: Zap },
]

function Menu({ voci }: { voci: Voce[] }) {
  return (
    <nav className="scheda" style={{ paddingTop: 0, paddingBottom: 0 }}>
      {voci.map(({ to, label, icona: Icona }) => (
        <Link key={to} to={to} className="voce-menu">
          <Icona size={22} aria-hidden />
          <span className="cresce">{label}</span>
          <ChevronRight size={20} aria-hidden />
        </Link>
      ))}
    </nav>
  )
}

export default function Info() {
  return (
    <>
      <h1>Info</h1>
      <Menu voci={voci} />
      <h2>Strumenti per animare</h2>
      <Menu voci={strumenti} />
    </>
  )
}
