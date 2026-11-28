import { Link } from 'react-router-dom'
import { BookUser, CalendarDays, ChevronRight, Dices, Palette, Smartphone, Trophy, Users } from 'lucide-react'

const voci = [
  { to: '/info/programmi', label: 'Programmi settimanali', icona: CalendarDays },
  { to: '/info/classifica', label: 'Classifica delle squadre', icona: Trophy },
  { to: '/info/giochi', label: 'Giochi: proponi e consulta', icona: Dices },
  { to: '/info/laboratori', label: 'Laboratori', icona: Palette },
  { to: '/info/turni', label: 'Turni di servizio', icona: Users },
  { to: '/info/rubrica', label: 'Rubrica dei responsabili', icona: BookUser },
  { to: '/come-installare', label: "Come installare l'app", icona: Smartphone },
]

export default function Info() {
  return (
    <>
      <h1>Info</h1>
      <nav className="scheda" style={{ paddingTop: 0, paddingBottom: 0 }}>
        {voci.map(({ to, label, icona: Icona }) => (
          <Link key={to} to={to} className="voce-menu">
            <Icona size={22} aria-hidden />
            <span className="cresce">{label}</span>
            <ChevronRight size={20} aria-hidden />
          </Link>
        ))}
      </nav>
    </>
  )
}
