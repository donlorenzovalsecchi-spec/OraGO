import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { messaggioErrore } from '../lib/errori'
import { Logo, Messaggio } from '../components/Comuni'

export default function Accesso() {
  const [email, setEmail] = useState('')
  const [codice, setCodice] = useState('')
  const [fase, setFase] = useState<'email' | 'codice'>('email')
  const [invio, setInvio] = useState(false)
  const [errore, setErrore] = useState('')

  async function chiediCodice(e?: FormEvent) {
    e?.preventDefault()
    setErrore('')
    setInvio(true)
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { shouldCreateUser: true },
    })
    setInvio(false)
    if (error) return setErrore(messaggioErrore(error))
    setFase('codice')
  }

  async function verifica(e: FormEvent) {
    e.preventDefault()
    setErrore('')
    setInvio(true)
    const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: codice.trim(), type: 'email' })
    setInvio(false)
    if (error) setErrore(messaggioErrore(error))
  }

  return (
    <div className="centrato">
      <div className="logo-accesso">
        <Logo completo altezza={120} />
      </div>
      <h1 style={{ textAlign: 'center' }}>Oratorio Estivo 2027</h1>
      <p className="sotto" style={{ textAlign: 'center', marginBottom: 24 }}>
        L'app degli animatori e dei volontari
      </p>
      <Messaggio tipo="errore">{errore}</Messaggio>

      {fase === 'email' ? (
        <form onSubmit={chiediCodice}>
          <div className="campo">
            <label htmlFor="email">La tua email</label>
            <input id="email" type="email" inputMode="email" autoComplete="email" required value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="nome@esempio.it" />
          </div>
          <button className="pulsante pieno" disabled={invio || !email}>
            {invio ? 'Invio in corso…' : 'Ricevi il codice'}
          </button>
          <p className="sotto" style={{ marginTop: 16 }}>
            Ti mandiamo un codice di 6 cifre. Usa l'email che hai dato al momento dell'iscrizione.
          </p>
        </form>
      ) : (
        <form onSubmit={verifica}>
          <Messaggio tipo="info">
            Abbiamo inviato il codice a <strong>{email}</strong>. Se non lo trovi, guarda nello spam e segna il mittente come attendibile.
          </Messaggio>
          <div className="campo">
            <label htmlFor="codice">Codice di 6 cifre</label>
            <input id="codice" className="codice-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}"
              maxLength={8} required value={codice} onChange={(e) => setCodice(e.target.value.replace(/\D/g, ''))} autoFocus />
          </div>
          <button className="pulsante pieno" disabled={invio || codice.length < 6}>
            {invio ? 'Verifica…' : 'Entra'}
          </button>
          <div className="fila-pulsanti" style={{ justifyContent: 'center', marginTop: 12 }}>
            <button type="button" className="pulsante leggero" onClick={() => chiediCodice()} disabled={invio}>
              Invia di nuovo
            </button>
            <button type="button" className="pulsante leggero" onClick={() => { setFase('email'); setCodice('') }}>
              Cambia email
            </button>
          </div>
        </form>
      )}
      <p style={{ textAlign: 'center', marginTop: 24 }}>
        <Link to="/come-installare">Come installare l'app sul telefono</Link>
      </p>
    </div>
  )
}
