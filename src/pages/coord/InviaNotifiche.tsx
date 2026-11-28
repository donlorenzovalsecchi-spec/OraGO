import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { caricaAvvisi } from '../../lib/avvisi'
import { dataOra } from '../../lib/date'
import { messaggioErrore } from '../../lib/errori'
import type { Destinatari, Notifica } from '../../lib/tipi'
import { Messaggio } from '../../components/Comuni'

const LINK = [
  { v: '', l: 'Nessun link' }, { v: '/', l: 'Oggi' }, { v: '/presenze', l: 'Presenze' }, { v: '/segnala', l: 'Segnala' },
  { v: '/verifica', l: 'Verifica' }, { v: '/info/programmi', l: 'Programmi' }, { v: '/info/turni', l: 'Turni' },
  { v: '/info/laboratori', l: 'Laboratori' }, { v: '/info/rubrica', l: 'Rubrica' }, { v: '/avvisi', l: 'Avvisi' },
]
const DEST: Record<Destinatari, string> = { tutti: 'Tutti', animatori: 'Animatori', volontari: 'Volontari', coordinatori: 'Coordinatori' }

export default function InviaNotifiche() {
  const { fasce } = useSessione()
  const [titolo, setTitolo] = useState('')
  const [testo, setTesto] = useState('')
  const [link, setLink] = useState('')
  const [dest, setDest] = useState<Destinatari>('tutti')
  const [fascia, setFascia] = useState('')
  const [invio, setInvio] = useState(false)
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)
  const [storico, setStorico] = useState<Notifica[]>([])
  const [stat, setStat] = useState<{ persone: number; dispositivi: number } | null>(null)

  const carica = useCallback(async () => {
    caricaAvvisi(30).then(setStorico).catch(() => {})
    const { data } = await supabase.rpc('statistiche_push')
    if (data?.[0]) setStat(data[0])
  }, [])
  useEffect(() => { carica() }, [carica])

  async function invia(e: FormEvent) {
    e.preventDefault()
    if (!confirm(`Inviare la notifica a: ${DEST[dest]}${fascia ? ` (${fasce.find((f) => f.id === Number(fascia))?.nome})` : ''}?`)) return
    setInvio(true)
    setMsg(null)
    const { data, error } = await supabase.functions.invoke('notifiche', { body: { azione: 'invia', titolo, testo, link: link || null, destinatari: dest, fascia_id: fascia ? Number(fascia) : null } })
    setInvio(false)
    if (error || data?.errore) return setMsg({ tipo: 'errore', testo: data?.errore ?? messaggioErrore(error) })
    setMsg({ tipo: 'ok', testo: `Inviata: ${data.persone} destinatari, arrivata su ${data.dispositivi} dispositivi. La vedono tutti anche negli Avvisi.` })
    setTitolo('')
    setTesto('')
    carica()
  }

  return (
    <>
      <h1>Invia notifica</h1>
      {stat && <p className="sotto">Notifiche attive: {stat.persone} persone su {stat.dispositivi} dispositivi.</p>}
      <Messaggio tipo="info">Niente dati personali né nomi di bambini: le notifiche compaiono anche a schermo bloccato.</Messaggio>
      <form className="scheda" onSubmit={invia}>
        <div className="campo"><label htmlFor="n-tit">Titolo</label><input id="n-tit" required maxLength={80} value={titolo} onChange={(e) => setTitolo(e.target.value)} /></div>
        <div className="campo"><label htmlFor="n-testo">Messaggio</label><textarea id="n-testo" required maxLength={500} value={testo} onChange={(e) => setTesto(e.target.value)} /><span className="sotto">{testo.length}/500</span></div>
        <div className="fila-pulsanti">
          <div className="campo" style={{ flex: 1, minWidth: 140 }}>
            <label htmlFor="n-dest">Destinatari</label>
            <select id="n-dest" value={dest} onChange={(e) => setDest(e.target.value as Destinatari)}>
              {(Object.keys(DEST) as Destinatari[]).map((d) => <option key={d} value={d}>{DEST[d]}</option>)}
            </select>
          </div>
          <div className="campo" style={{ flex: 1, minWidth: 140 }}>
            <label htmlFor="n-fascia">Fascia</label>
            <select id="n-fascia" value={fascia} onChange={(e) => setFascia(e.target.value)}>
              <option value="">Tutte</option>{fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
            </select>
          </div>
        </div>
        <div className="campo">
          <label htmlFor="n-link">Apri la sezione</label>
          <select id="n-link" value={link} onChange={(e) => setLink(e.target.value)}>{LINK.map((x) => <option key={x.v} value={x.v}>{x.l}</option>)}</select>
        </div>
        {msg && <Messaggio tipo={msg.tipo}>{msg.testo}</Messaggio>}
        <button className="pulsante pieno" disabled={invio || !titolo.trim() || !testo.trim()}><Send size={20} aria-hidden /> {invio ? 'Invio…' : 'Invia notifica'}</button>
      </form>
      {storico.length > 0 && (
        <section className="scheda">
          <h2>Inviate</h2>
          <ul className="lista">
            {storico.map((n) => (
              <li key={n.id}>
                <strong>{n.titolo}</strong>
                <div className="sotto">{dataOra(n.created_at)} · {DEST[n.destinatari]}{n.fascia_id ? ` · ${fasce.find((f) => f.id === n.fascia_id)?.nome}` : ''} · {n.dispositivi_raggiunti} dispositivi</div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
