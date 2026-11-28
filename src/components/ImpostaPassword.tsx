import { useState, type FormEvent } from 'react'
import { KeyRound } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { messaggioErrore } from '../lib/errori'
import { passwordImpostata, segnaPasswordImpostata } from '../lib/accesso'
import { Messaggio } from './Comuni'

/** Scelta della password per l'accesso rapido (il telefono la salva e la compila con Face ID o impronta) */
export default function ImpostaPassword({ email, onFatto }: { email: string; onFatto?: () => void }) {
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [invio, setInvio] = useState(false)
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)
  const gia = passwordImpostata()

  async function salva(e: FormEvent) {
    e.preventDefault()
    if (pw.length < 8 || !/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) return setMsg({ tipo: 'errore', testo: 'Usa almeno 8 caratteri, con lettere e numeri.' })
    if (pw !== pw2) return setMsg({ tipo: 'errore', testo: 'Le due password non coincidono.' })
    setInvio(true)
    const { error } = await supabase.auth.updateUser({ password: pw })
    setInvio(false)
    if (error) return setMsg({ tipo: 'errore', testo: messaggioErrore(error) })
    segnaPasswordImpostata()
    setPw('')
    setPw2('')
    setMsg({ tipo: 'ok', testo: 'Password salvata. Se il telefono ti propone di ricordarla, accetta: la prossima volta basterà Face ID o l\'impronta.' })
    onFatto?.()
  }

  return (
    <form onSubmit={salva}>
      <h2><KeyRound size={22} aria-hidden /> {gia ? 'Cambia password' : 'Accesso rapido con password'}</h2>
      {!gia && <p>Scegli una password: il telefono la ricorda e la compila con Face ID o impronta. Il codice via email resta sempre disponibile.</p>}
      {/* campo nascosto: serve al portachiavi del telefono per associare la password all'email */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <div className="campo">
        <label htmlFor="nuova-pw">Nuova password</label>
        <input id="nuova-pw" name="new-password" type="password" autoComplete="new-password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} />
      </div>
      <div className="campo">
        <label htmlFor="nuova-pw2">Ripeti la password</label>
        <input id="nuova-pw2" type="password" autoComplete="new-password" minLength={8} required value={pw2} onChange={(e) => setPw2(e.target.value)} />
      </div>
      {msg && <Messaggio tipo={msg.tipo}>{msg.testo}</Messaggio>}
      <button className="pulsante" disabled={invio}>{invio ? 'Salvataggio…' : 'Salva password'}</button>
    </form>
  )
}
