import { Link } from 'react-router-dom'
import { BookUser, CalendarDays, ChevronRight, FileUp, Users } from 'lucide-react'

const voci = [
  { to: '/coord/utenti', label: 'Utenti', sotto: 'Animatori, volontari e coordinatori', icona: Users },
  { to: '/coord/import', label: 'Importa utenti', sotto: 'Da file Excel o CSV', icona: FileUp },
  { to: '/coord/rubrica', label: 'Rubrica', sotto: 'Ambiti e responsabili', icona: BookUser },
  { to: '/coord/programmi', label: 'Programmi', sotto: 'Schede settimanali', icona: CalendarDays },
]

export default function Coordinatore() {
  return (
    <>
      <h1>Area coordinatore</h1>
      <nav className="scheda" style={{ paddingTop: 0, paddingBottom: 0 }}>
        {voci.map(({ to, label, sotto, icona: Icona }) => (
          <Link key={to} to={to} className="voce-menu">
            <Icona size={22} aria-hidden />
            <span className="cresce">
              {label}
              <span className="sotto" style={{ display: 'block', fontWeight: 400 }}>{sotto}</span>
            </span>
            <ChevronRight size={20} aria-hidden />
          </Link>
        ))}
      </nav>
      <p className="sotto">Presenze, segnalazioni, verifiche e notifiche arriveranno nelle prossime fasi.</p>
    </>
  )
}
