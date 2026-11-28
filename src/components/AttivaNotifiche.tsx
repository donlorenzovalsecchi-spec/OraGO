import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, BellOff } from 'lucide-react'
import { attivaNotifiche, disattivaNotifiche, iscrizioneAttuale, installata, isIOS, pushSupportate } from '../lib/push'
import { messaggioErrore } from '../lib/errori'
import { Messaggio } from './Comuni'

/** Pulsante "Attiva notifiche" con le spiegazioni per iPhone */
export default function AttivaNotifiche({ compatta, onAttivate }: { compatta?: boolean; onAttivate?: () => void }) {
  const [attive, setAttive] = useState<boolean | null>(null)
  const [invio, setInvio] = useState(false)
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)

  useEffect(() => { iscrizioneAttuale().then((s) => setAttive(!!s && Notification.permission === 'granted')).catch(() => setAttive(false)) }, [])

  if (isIOS() && !installata()) {
    return (
      <div>
        <h2><Bell size={22} aria-hidden /> Notifiche</h2>
        <p>Su iPhone le notifiche funzionano solo se apri l'app dall'icona sulla schermata Home (iOS 16.4 o successivo).</p>
        <Link to="/come-installare" className="pulsante secondario piccolo">Come installarla</Link>
      </div>
    )
  }
  if (!pushSupportate()) return compatta ? null : <p className="sotto">Questo browser non supporta le notifiche. Gli avvisi restano comunque nella campanella in alto.</p>
  if (attive === null) return null

  async function attiva() {
    setInvio(true)
    setMsg(null)
    try {
      const r = await attivaNotifiche()
      setAttive(true)
      if (r.falliti > 0 && r.dispositivi === 0) setMsg({ tipo: 'errore', testo: 'Il servizio notifiche del telefono ha rifiutato l\'invio. Disattiva e riattiva le notifiche; se continua, avvisa il coordinatore.' })
      else setMsg({ tipo: 'ok', testo: 'Notifiche attive! Dovresti ricevere subito una notifica di prova.' })
      onAttivate?.()
    } catch (e) {
      setMsg({ tipo: 'errore', testo: messaggioErrore(e) })
    } finally {
      setInvio(false)
    }
  }

  async function disattiva() {
    setInvio(true)
    await disattivaNotifiche().catch(() => {})
    setAttive(false)
    setInvio(false)
    setMsg(null)
  }

  return (
    <div>
      <h2><Bell size={22} aria-hidden /> Notifiche</h2>
      {attive ? (
        <>
          <p>Le notifiche sono attive su questo telefono.</p>
          <div className="fila-pulsanti">
            <button className="pulsante secondario piccolo" onClick={attiva} disabled={invio}><Bell size={18} aria-hidden /> {invio ? 'Invio…' : 'Manda una prova'}</button>
            <button className="pulsante leggero piccolo" onClick={disattiva} disabled={invio}><BellOff size={18} aria-hidden /> Disattiva</button>
          </div>
        </>
      ) : (
        <>
          <p>Ricevi gli avvisi del coordinatore anche ad app chiusa. Restano comunque nella campanella in alto.</p>
          <button className="pulsante" onClick={attiva} disabled={invio}><Bell size={20} aria-hidden /> {invio ? 'Attivazione…' : 'Attiva notifiche'}</button>
        </>
      )}
      {msg && <div style={{ marginTop: 12 }}><Messaggio tipo={msg.tipo}>{msg.testo}</Messaggio></div>}
    </div>
  )
}
