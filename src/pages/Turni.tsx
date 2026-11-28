import { useEffect, useMemo, useState } from 'react'
import { useSessione } from '../context/Sessione'
import { caricaServizi, caricaTurni } from '../lib/organizzazione'
import { giornoBreve, giorniSettimana, oggiISO } from '../lib/date'
import { messaggioErrore } from '../lib/errori'
import { nomeCompleto } from '../lib/nomi'
import { SEDI, type NomeProfilo, type Sede, type Servizio, type Turno } from '../lib/tipi'
import { Caricamento, Messaggio } from '../components/Comuni'

export default function Turni() {
  const { settimane, fasceOrarie, fasce, profilo } = useSessione()
  const tutti = useMemo(() => settimane.flatMap(giorniSettimana), [settimane])
  const oggi = oggiISO()
  const [giorno, setGiorno] = useState(tutti.includes(oggi) ? oggi : tutti.find((g) => g > oggi) ?? tutti[0] ?? oggi)
  const miaSede = fasce.find((f) => f.id === profilo?.fascia_id)?.sede
  const [sede, setSede] = useState<Sede | ''>(miaSede ?? '')
  const [soloMiei, setSoloMiei] = useState(false)
  const [servizi, setServizi] = useState<Servizio[]>([])
  const [dati, setDati] = useState<{ turni: Turno[]; nomi: Map<string, NomeProfilo> } | null>(null)
  const [errore, setErrore] = useState('')

  useEffect(() => { caricaServizi(true).then(setServizi).catch(() => {}) }, [])
  useEffect(() => {
    let vivo = true
    caricaTurni(giorno).then((d) => vivo && setDati(d)).catch((e) => vivo && setErrore(messaggioErrore(e)))
    return () => { vivo = false }
  }, [giorno])

  const filtrati = (dati?.turni ?? []).filter((t) => (!sede || t.sede === sede) && (!soloMiei || t.profilo_id === profilo?.id))
  const sedi = (['Luino', 'Creva'] as Sede[]).filter((s) => filtrati.some((t) => t.sede === s))

  return (
    <>
      <h1>Turni di servizio</h1>
      <div className="campo">
        <label htmlFor="t-giorno">Giorno</label>
        <select id="t-giorno" value={giorno} onChange={(e) => { setDati(null); setGiorno(e.target.value) }}>
          {tutti.map((g) => <option key={g} value={g}>{giornoBreve(g)} {g.slice(5).split('-').reverse().join('/')}{g === oggi ? ' (oggi)' : ''}</option>)}
        </select>
      </div>
      <div className="fila-pulsanti" style={{ marginBottom: 12 }}>
        <div className="campo" style={{ flex: 1, margin: 0 }}>
          <label htmlFor="t-sede" className="visually-hidden">Sede</label>
          <select id="t-sede" value={sede} onChange={(e) => setSede(e.target.value as Sede | '')}>
            <option value="">Tutte le sedi</option>
            <option value="Luino">{SEDI.Luino}</option>
            <option value="Creva">{SEDI.Creva}</option>
          </select>
        </div>
        <button className={`pulsante piccolo ${soloMiei ? '' : 'secondario'}`} aria-pressed={soloMiei} onClick={() => setSoloMiei(!soloMiei)}>Solo i miei</button>
      </div>
      <Messaggio tipo="errore">{errore}</Messaggio>
      {!dati ? <Caricamento /> : filtrati.length === 0 ? <div className="scheda vuoto">Nessun turno per questo giorno.</div> : sedi.map((s) => (
        <section key={s} className="scheda">
          <h2>{SEDI[s]}</h2>
          {fasceOrarie.map((fo) => {
            const delFo = filtrati.filter((t) => t.sede === s && t.fascia_oraria_id === fo.id)
            if (!delFo.length) return null
            const perServizio = servizi.filter((sv) => delFo.some((t) => t.servizio_id === sv.id))
            return (
              <div key={fo.id} style={{ marginBottom: 12 }}>
                <h3>{fo.nome}</h3>
                <ul className="lista">
                  {perServizio.map((sv) => {
                    const pers = delFo.filter((t) => t.servizio_id === sv.id)
                    const mio = pers.some((t) => t.profilo_id === profilo?.id)
                    return (
                      <li key={sv.id}>
                        <div className="riga"><strong className="cresce">{sv.nome}</strong>{mio && <span className="etichetta">Tu ci sei</span>}</div>
                        <div className="sotto">{pers.map((t) => nomeCompleto(dati.nomi.get(t.profilo_id))).sort().join(', ')}</div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </section>
      ))}
    </>
  )
}
