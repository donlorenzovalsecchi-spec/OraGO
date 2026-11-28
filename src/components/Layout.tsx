import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Bell, CalendarCheck, ClipboardCheck, Home, Info, Megaphone, ShieldCheck, UserRound } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { Logo } from './Comuni'
import AggiornamentoApp from './AggiornamentoApp'
import BannerNotifica from './BannerNotifica'
import { contaNonLetti } from '../lib/avvisi'
import { supabase } from '../lib/supabase'
import { indiceCronologia, isAnnidata, isAppIOS, paginaGenitore, titoloPagina } from '../lib/navigazione'

const voci = [
  { to: '/', label: 'Oggi', icona: Home, end: true },
  { to: '/presenze', label: 'Presenze', icona: CalendarCheck },
  { to: '/segnala', label: 'Segnala', icona: Megaphone },
  { to: '/info', label: 'Info', icona: Info },
  { to: '/verifica', label: 'Verifica', icona: ClipboardCheck },
]

export default function Layout() {
  const { isCoordinatore } = useSessione()
  const [nonLetti, setNonLetti] = useState(0)
  const [nuove, setNuove] = useState(0)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const annidata = isAnnidata(pathname)
  const primaVolta = useRef(true)

  // Indietro: torna alla pagina precedente se c'è, altrimenti alla pagina "genitore"
  const indietro = useCallback(() => {
    if (indiceCronologia() > 0) navigate(-1)
    else navigate(paginaGenitore(pathname), { replace: true })
  }, [navigate, pathname])

  // Se l'app si apre direttamente in una pagina annidata (link di una notifica),
  // mette prima la pagina genitore nella cronologia: così l'indietro del telefono
  // porta lì invece di chiudere l'app.
  useEffect(() => {
    if (!primaVolta.current) return
    primaVolta.current = false
    if (annidata && indiceCronologia() === 0) {
      const qui = pathname
      navigate(paginaGenitore(qui), { replace: true })
      navigate(qui)
    }
  }, [annidata, navigate, pathname])

  // Ogni nuova pagina parte dall'alto
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  // iPhone con l'app sulla Home: scorrere dal bordo sinistro verso destra = indietro
  useEffect(() => {
    if (!annidata || !isAppIOS()) return
    let inizio: { x: number; y: number } | null = null
    const giu = (e: TouchEvent) => {
      const t = e.touches[0]
      inizio = t.clientX < 24 ? { x: t.clientX, y: t.clientY } : null
    }
    const su = (e: TouchEvent) => {
      if (!inizio) return
      const t = e.changedTouches[0]
      const dx = t.clientX - inizio.x, dy = Math.abs(t.clientY - inizio.y)
      inizio = null
      if (dx > 80 && dy < 60) indietro()
    }
    document.addEventListener('touchstart', giu, { passive: true })
    document.addEventListener('touchend', su, { passive: true })
    return () => { document.removeEventListener('touchstart', giu); document.removeEventListener('touchend', su) }
  }, [annidata, indietro])

  useEffect(() => {
    const aggiorna = () => {
      contaNonLetti().then(setNonLetti).catch(() => {})
      if (isCoordinatore)
        supabase.from('segnalazioni').select('id', { count: 'exact', head: true }).eq('stato', 'nuova')
          .then(({ count }) => setNuove(count ?? 0))
    }
    aggiorna()
    const t = setInterval(aggiorna, 60000)
    window.addEventListener('avvisi-letti', aggiorna)
    document.addEventListener('visibilitychange', aggiorna)
    return () => { clearInterval(t); window.removeEventListener('avvisi-letti', aggiorna); document.removeEventListener('visibilitychange', aggiorna) }
  }, [isCoordinatore, pathname])
  return (
    <div className={pathname.startsWith('/coord') ? 'app area-coord' : 'app'}>
      <header className="testata">
        {annidata ? (
          <button type="button" className="icona-btn indietro" onClick={indietro} aria-label="Indietro">
            <ArrowLeft size={24} />
          </button>
        ) : (
          <Logo altezza={32} />
        )}
        <span className="titolo">{annidata ? titoloPagina(pathname) : 'OraGO'}</span>
        {isCoordinatore && (
          <Link to="/coord" className="icona-btn" aria-label={`Area coordinatore${nuove ? `, ${nuove} segnalazioni nuove` : ''}`}>
            <ShieldCheck size={22} />
            {nuove > 0 && <span className="contatore" aria-hidden>{nuove}</span>}
          </Link>
        )}
        <Link to="/avvisi" className="icona-btn" aria-label={`Avvisi${nonLetti ? `, ${nonLetti} non letti` : ''}`}>
          <Bell size={22} />
          {nonLetti > 0 && <span className="contatore" aria-hidden>{nonLetti > 9 ? '9+' : nonLetti}</span>}
        </Link>
        <Link to="/profilo" className="icona-btn" aria-label="Il mio profilo">
          <UserRound size={22} />
        </Link>
      </header>
      <BannerNotifica />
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
