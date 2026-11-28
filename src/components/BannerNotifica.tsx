import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, X } from 'lucide-react'

interface Notifica { titolo: string; testo: string; link: string }

/** Con l'app aperta e in uso, la notifica push compare anche come banner in alto (oltre a quella del telefono). */
export default function BannerNotifica() {
  const [n, setN] = useState<Notifica | null>(null)
  const naviga = useNavigate()

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    const ricevi = (e: MessageEvent) => {
      if (e.data?.type !== 'notifica') return
      setN({ titolo: e.data.titolo, testo: e.data.testo, link: e.data.link })
      window.dispatchEvent(new Event('avvisi-letti')) // aggiorna il pallino della campanella
      navigator.vibrate?.([200, 100, 200])
    }
    navigator.serviceWorker.addEventListener('message', ricevi)
    return () => navigator.serviceWorker.removeEventListener('message', ricevi)
  }, [])

  useEffect(() => {
    if (!n) return
    const t = setTimeout(() => setN(null), 8000)
    return () => clearTimeout(t)
  }, [n])

  if (!n) return null
  return (
    <div className="banner-notifica" role="alert">
      <button type="button" className="banner-corpo" onClick={() => { setN(null); naviga(n.link) }}>
        <Bell size={20} aria-hidden />
        <span className="cresce"><strong>{n.titolo}</strong>{n.testo && <span className="banner-testo">{n.testo}</span>}</span>
      </button>
      <button type="button" className="icona-btn" aria-label="Chiudi" onClick={() => setN(null)}><X size={18} /></button>
    </div>
  )
}
