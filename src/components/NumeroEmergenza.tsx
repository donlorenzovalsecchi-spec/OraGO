import { useEffect, useState, type FormEvent } from 'react'
import { Phone } from 'lucide-react'
import { caricaEmergenza, salvaEmergenza } from '../lib/impostazioni'
import { messaggioErrore } from '../lib/errori'
import { Messaggio } from './Comuni'

/** Coordinatore: chi chiamare per le urgenze, mostrato in alto nella pagina Oggi */
export default function NumeroEmergenza() {
  const [nome, setNome] = useState('')
  const [telefono, setTelefono] = useState('')
  const [esito, setEsito] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)
  useEffect(() => { caricaEmergenza().then((e) => { if (e) { setNome(e.nome); setTelefono(e.telefono) } }).catch(() => {}) }, [])

  async function salva(ev: FormEvent) {
    ev.preventDefault()
    const errore = await salvaEmergenza({ nome, telefono })
    setEsito(errore ? { tipo: 'errore', testo: messaggioErrore(errore) }
      : { tipo: 'ok', testo: telefono.trim() ? 'Salvato: il tasto compare in alto nella pagina Oggi.' : 'Tolto il tasto dalla pagina Oggi.' })
  }
  return (
    <form className="scheda" onSubmit={salva}>
      <h2><Phone size={20} aria-hidden /> Chi chiamare per le urgenze</h2>
      <p className="sotto">Compare a tutti come tasto "Chiama" fisso in alto nella pagina Oggi. Lascia vuoto il numero per toglierlo.</p>
      <div className="campo"><label htmlFor="em-nome">Nome</label>
        <input id="em-nome" maxLength={40} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Es. don Lorenzo" /></div>
      <div className="campo"><label htmlFor="em-tel">Numero di telefono</label>
        <input id="em-tel" type="tel" inputMode="tel" autoComplete="off" maxLength={20} value={telefono} onChange={(e) => setTelefono(e.target.value)} /></div>
      {esito && <Messaggio tipo={esito.tipo}>{esito.testo}</Messaggio>}
      <button className="pulsante">Salva</button>
    </form>
  )
}
