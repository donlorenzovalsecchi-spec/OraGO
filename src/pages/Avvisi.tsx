import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { caricaAvvisi, lettiFino, segnaLetti } from '../lib/avvisi'
import { dataOra } from '../lib/date'
import { messaggioErrore } from '../lib/errori'
import type { Notifica } from '../lib/tipi'
import { Caricamento, Messaggio } from '../components/Comuni'
import AttivaNotifiche from '../components/AttivaNotifiche'

export default function Avvisi() {
  const [avvisi, setAvvisi] = useState<Notifica[] | null>(null)
  const [errore, setErrore] = useState('')
  const [letti] = useState(lettiFino())

  useEffect(() => {
    caricaAvvisi()
      .then((a) => { setAvvisi(a); if (a[0]) segnaLetti(a[0].created_at) })
      .catch((e) => { setErrore(messaggioErrore(e)); setAvvisi([]) })
  }, [])

  if (!avvisi) return <Caricamento />
  return (
    <>
      <h1>Avvisi</h1>
      <Messaggio tipo="errore">{errore}</Messaggio>
      {avvisi.length === 0 && <div className="scheda vuoto">Nessun avviso per ora.</div>}
      {avvisi.map((a) => (
        <article key={a.id} className={`scheda ${a.created_at > letti ? 'evidenza' : ''}`}>
          <div className="riga" style={{ alignItems: 'flex-start' }}>
            <h2 className="cresce">{a.titolo}</h2>
            {a.created_at > letti && <span className="etichetta">Nuovo</span>}
          </div>
          <p className="sotto">{dataOra(a.created_at)}</p>
          <p style={{ whiteSpace: 'pre-line' }}>{a.testo}</p>
          {a.link && <Link to={a.link}>Apri</Link>}
        </article>
      ))}
      <div className="scheda"><AttivaNotifiche compatta /></div>
    </>
  )
}
