import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, LogOut } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { supabase } from '../lib/supabase'
import { caricaFoto } from '../lib/foto'
import { messaggioErrore } from '../lib/errori'
import { SEDI } from '../lib/tipi'
import { Avatar, BadgeFascia, Messaggio } from '../components/Comuni'
import ImpostaPassword from '../components/ImpostaPassword'
import AttivaNotifiche from '../components/AttivaNotifiche'

export default function Profilo() {
  const { profilo, fasce, ricarica, esci } = useSessione()
  const input = useRef<HTMLInputElement>(null)
  const [invio, setInvio] = useState(false)
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)
  const [versione, setVersione] = useState('')
  if (!profilo) return null
  const fascia = fasce.find((f) => f.id === profilo.fascia_id)

  async function cambiaFoto(file?: File) {
    if (!file || !profilo) return
    setInvio(true)
    setMsg(null)
    try {
      const path = await caricaFoto(profilo.id, file)
      const { error } = await supabase.rpc('aggiorna_mia_foto', { path })
      if (error) throw error
      setVersione(String(Date.now()))
      await ricarica()
      setMsg({ tipo: 'ok', testo: 'Foto aggiornata.' })
    } catch (e) {
      setMsg({ tipo: 'errore', testo: messaggioErrore(e) })
    } finally {
      setInvio(false)
    }
  }

  return (
    <>
      <h1>Il mio profilo</h1>
      <div className="scheda" style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
          <Avatar path={profilo.foto_path} nome={`${profilo.nome} ${profilo.cognome}`} grande versione={versione} />
        </div>
        <h2 style={{ justifyContent: 'center' }}>{profilo.nome} {profilo.cognome}</h2>
        <p className="sotto">
          {profilo.tipo === 'volontario' ? 'Volontario' : 'Animatore'}
          {profilo.ruolo === 'coordinatore' && ' · Coordinatore'}
        </p>
        <p><BadgeFascia fascia={fascia} /></p>
        {fascia && <p className="sotto">{SEDI[fascia.sede]}</p>}
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => cambiaFoto(e.target.files?.[0])} />
        <button className="pulsante secondario" onClick={() => input.current?.click()} disabled={invio}>
          <Camera size={20} aria-hidden /> {invio ? 'Caricamento…' : profilo.foto_path ? 'Cambia foto' : 'Aggiungi foto'}
        </button>
        <p className="sotto" style={{ marginTop: 8 }}>La foto la vedono solo i coordinatori.</p>
      </div>
      {msg && <Messaggio tipo={msg.tipo}>{msg.testo}</Messaggio>}
      <div className="scheda">
        <ul className="lista">
          <li><div className="sotto">Email</div>{profilo.email}</li>
          <li><div className="sotto">Telefono</div>{profilo.telefono || '—'}</li>
        </ul>
        <p className="sotto">Per correggere i tuoi dati chiedi al coordinatore.</p>
      </div>
      <div className="scheda"><ImpostaPassword email={profilo.email} /></div>
      <div className="scheda"><AttivaNotifiche /></div>
      <div className="pila">
        <Link to="/come-installare" className="pulsante secondario pieno">Come installare l'app</Link>
        <button className="pulsante leggero pieno" onClick={esci}><LogOut size={20} aria-hidden /> Esci</button>
      </div>
    </>
  )
}
