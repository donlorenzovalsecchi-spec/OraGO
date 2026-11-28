import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Sun } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { caricaProgrammi } from '../lib/programmi'
import { dataEstesa, numeroGiorno, oggiISO, settimanaDi } from '../lib/date'
import type { Programma } from '../lib/tipi'
import { BadgeFascia } from '../components/Comuni'
import ElencoAttivita from '../components/ElencoAttivita'

export default function Oggi() {
  const { profilo, settimane, fasce } = useSessione()
  const oggi = oggiISO()
  const giorno = numeroGiorno(settimane, oggi)
  const settimana = settimanaDi(settimane, oggi)
  const [programma, setProgramma] = useState<Programma[] | null>(null)
  const primo = settimane[0]?.inizio
  const mancano = primo && oggi < primo ? Math.round((Date.parse(primo) - Date.parse(oggi)) / 86400000) : null

  useEffect(() => {
    if (!settimana) return
    caricaProgrammi(settimana.numero, profilo?.fascia_id ?? null)
      .then((r) => setProgramma(r.filter((x) => x.giorno === oggi)))
      .catch(() => setProgramma([]))
  }, [settimana, profilo?.fascia_id, oggi])

  return (
    <>
      <p className="sotto" style={{ textTransform: 'capitalize', marginBottom: 2 }}>{dataEstesa(oggi)}</p>
      <h1>Ciao {profilo?.nome}!</h1>
      <p>
        <BadgeFascia fascia={fasce.find((f) => f.id === profilo?.fascia_id)} />
      </p>

      {giorno ? (
        <div className="scheda">
          <h2><Sun size={22} aria-hidden /> Giorno {giorno.n} di {giorno.totale}</h2>
          <p className="sotto">Settimana {settimana?.numero}</p>
        </div>
      ) : mancano !== null ? (
        <div className="scheda">
          <h2><Sun size={22} aria-hidden /> Mancano {mancano} giorni</h2>
          <p className="sotto">L'Oratorio Estivo inizia mercoledì 9 giugno 2027.</p>
        </div>
      ) : (
        <div className="scheda"><h2>Oratorio Estivo 2027</h2><p className="sotto">Grazie per il servizio di quest'estate!</p></div>
      )}

      {settimana && (
        <section className="scheda">
          <h2><CalendarDays size={22} aria-hidden /> Il programma di oggi</h2>
          {programma && <ElencoAttivita righe={programma} fasce={fasce} />}
          <Link to="/info/programmi">Tutta la settimana</Link>
        </section>
      )}

      <div className="scheda">
        <h2>Prima volta?</h2>
        <p>Aggiungi l'app alla schermata Home: così si apre come un'app vera e potrai ricevere le notifiche.</p>
        <Link to="/come-installare" className="pulsante secondario piccolo">Come installarla</Link>
      </div>
    </>
  )
}
