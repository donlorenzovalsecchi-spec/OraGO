import { useEffect, useMemo, useState } from 'react'
import { useSessione } from '../context/Sessione'
import { caricaProgrammi, ultimoAggiornamento } from '../lib/programmi'
import { dataOra, giornoBreve, giorniSettimana, oggiISO, settimanaCorrente } from '../lib/date'
import { messaggioErrore } from '../lib/errori'
import type { Programma } from '../lib/tipi'
import { BadgeFascia, Caricamento, Messaggio } from '../components/Comuni'
import ElencoAttivita from '../components/ElencoAttivita'

export default function Programmi() {
  const { settimane, fasce, profilo, isCoordinatore } = useSessione()
  const iniziale = settimanaCorrente(settimane)
  const [numero, setNumero] = useState(iniziale?.numero ?? 1)
  const [fascia, setFascia] = useState<number | null | 'tutte'>(isCoordinatore && !profilo?.fascia_id ? 'tutte' : profilo?.fascia_id ?? null)
  const settimana = settimane.find((s) => s.numero === numero)
  const giorni = useMemo(() => (settimana ? giorniSettimana(settimana) : []), [settimana])
  const oggi = oggiISO()
  const [giorno, setGiorno] = useState<string>('')
  const [righe, setRighe] = useState<Programma[] | null>(null)
  const [errore, setErrore] = useState('')

  useEffect(() => {
    setGiorno(giorni.includes(oggi) ? oggi : giorni[0] ?? '')
  }, [giorni, oggi])

  useEffect(() => {
    setRighe(null)
    caricaProgrammi(numero, fascia).then(setRighe).catch((e) => { setErrore(messaggioErrore(e)); setRighe([]) })
  }, [numero, fascia])

  const delGiorno = (righe ?? []).filter((r) => r.giorno === giorno)
  const agg = righe ? ultimoAggiornamento(righe) : null
  const miaFascia = fasce.find((f) => f.id === profilo?.fascia_id)

  return (
    <>
      <h1>Programmi</h1>
      {agg && <p className="sotto">Aggiornato il {dataOra(agg)}</p>}
      <div className="campo">
        <label htmlFor="sett">Settimana</label>
        <select id="sett" value={numero} onChange={(e) => setNumero(Number(e.target.value))}>
          {settimane.map((s) => (
            <option key={s.numero} value={s.numero}>
              Settimana {s.numero} · {giornoBreve(s.inizio)} – {giornoBreve(s.fine)}
            </option>
          ))}
        </select>
      </div>
      {isCoordinatore ? (
        <div className="campo">
          <label htmlFor="fascia">Fascia</label>
          <select id="fascia" value={String(fascia)} onChange={(e) => setFascia(e.target.value === 'tutte' ? 'tutte' : e.target.value === 'null' ? null : Number(e.target.value))}>
            <option value="tutte">Tutto il programma</option>
            <option value="null">Solo attività comuni</option>
            {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
        </div>
      ) : (
        <p><BadgeFascia fascia={miaFascia} /></p>
      )}
      <div className="schede-giorni" role="group" aria-label="Giorno">
        {giorni.map((g) => (
          <button key={g} aria-pressed={g === giorno} onClick={() => setGiorno(g)}>
            {giornoBreve(g)}
          </button>
        ))}
      </div>
      <Messaggio tipo="errore">{errore}</Messaggio>
      <div className="scheda">{righe ? <ElencoAttivita righe={delGiorno} fasce={fasce} mostraFascia={fascia === 'tutte'} /> : <Caricamento />}</div>
    </>
  )
}
