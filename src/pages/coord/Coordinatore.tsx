import { Link } from 'react-router-dom'
import { Bell, ClipboardCheck, Megaphone, BookUser, CalendarCheck, CalendarDays, ChevronRight, FileUp, ListChecks, Palette, QrCode, ShieldAlert, Users, UsersRound } from 'lucide-react'

const voci = [
  { to: '/coord/segnalazioni', label: 'Segnalazioni', sotto: 'Nuove e gestite, note, export', icona: Megaphone },
  { to: '/coord/verifiche', label: 'Verifiche', sotto: 'Medie, commenti, chi manca, domande', icona: ClipboardCheck },
  { to: '/coord/notifiche', label: 'Invia notifica', sotto: 'Avvisi push a tutti o a gruppi', icona: Bell },
  { to: '/coord/presenze', label: 'Presenze', sotto: 'Griglia, totali, chi non ha confermato, export', icona: CalendarCheck },
  { to: '/coord/utenti', label: 'Utenti', sotto: 'Animatori, volontari e coordinatori', icona: Users },
  { to: '/coord/import', label: 'Importa utenti', sotto: 'Da file Excel o CSV', icona: FileUp },
  { to: '/coord/rubrica', label: 'Rubrica', sotto: 'Ambiti e responsabili', icona: BookUser },
  { to: '/coord/programmi', label: 'Programmi', sotto: 'Schede settimanali', icona: CalendarDays },
  { to: '/coord/laboratori', label: 'Laboratori', sotto: 'Orari, responsabili, animatori assegnati', icona: Palette },
  { to: '/coord/turni', label: 'Turni di servizio', sotto: 'Per giorno e sede, import da Excel/CSV', icona: UsersRound },
  { to: '/coord/liste', label: 'Liste', sotto: 'Servizi, fasce orarie, categorie delle segnalazioni', icona: ListChecks },
  { to: '/coord/condividi', label: "Condividi l'app", sotto: 'QR code e locandina da stampare', icona: QrCode },
  { to: '/coord/chiusura', label: 'Chiusura', sotto: 'Export finale e cancellazione dei dati', icona: ShieldAlert },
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
    </>
  )
}
