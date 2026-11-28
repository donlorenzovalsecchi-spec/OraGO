import { NavLink, Outlet, Link } from 'react-router-dom'
import { Bell, CalendarCheck, ClipboardCheck, Home, Info, Megaphone, ShieldCheck, UserRound } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { Logo } from './Comuni'
import AggiornamentoApp from './AggiornamentoApp'

const voci = [
  { to: '/', label: 'Oggi', icona: Home, end: true },
  { to: '/presenze', label: 'Presenze', icona: CalendarCheck },
  { to: '/segnala', label: 'Segnala', icona: Megaphone },
  { to: '/info', label: 'Info', icona: Info },
  { to: '/verifica', label: 'Verifica', icona: ClipboardCheck },
]

export default function Layout() {
  const { isCoordinatore } = useSessione()
  return (
    <div className="app">
      <header className="testata">
        <Logo altezza={32} />
        <span className="titolo">Oratorio Estivo 2027</span>
        {isCoordinatore && (
          <Link to="/coord" className="icona-btn" aria-label="Area coordinatore">
            <ShieldCheck size={22} />
          </Link>
        )}
        <Link to="/avvisi" className="icona-btn" aria-label="Avvisi">
          <Bell size={22} />
        </Link>
        <Link to="/profilo" className="icona-btn" aria-label="Il mio profilo">
          <UserRound size={22} />
        </Link>
      </header>
      <main className="contenuto">
        <AggiornamentoApp />
        <Outlet />
      </main>
      <nav className="barra" aria-label="Navigazione principale">
        {voci.map(({ to, label, icona: Icona, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icona size={24} strokeWidth={1.8} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
