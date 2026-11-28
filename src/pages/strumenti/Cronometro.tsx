import { useEffect, useState } from 'react'
import { Flag, Pause, Play, RotateCcw } from 'lucide-react'
import SceltaSquadre, { NomeSquadra } from '../../components/SceltaSquadre'
import { formatoTempo, leggi, scrivi, squadreIniziali, useSchermoAcceso, useTic, type SquadraStrumento } from '../../lib/strumenti'

interface Crono extends SquadraStrumento { avviato: number | null; accumulato: number; giri: number[] }

const nuovo = (s: SquadraStrumento): Crono => ({ ...s, avviato: null, accumulato: 0, giri: [] })
const tempo = (c: Crono, adesso: number) => c.accumulato + (c.avviato ? adesso - c.avviato : 0)

/** Cronometro singolo o uno per squadra, con giri */
export default function Cronometro() {
  const [cr, setCr] = useState<Crono[]>(() => leggi('cronometri', squadreIniziali(1).map(nuovo)))
  const corre = cr.some((c) => c.avviato)
  const adesso = useTic(corre)
  useSchermoAcceso(corre)
  useEffect(() => scrivi('cronometri', cr), [cr])

  const cambia = (i: number, f: (c: Crono) => Crono) => setCr((l) => l.map((c, j) => (j === i ? f(c) : c)))
  const avvia = (c: Crono): Crono => (c.avviato ? c : { ...c, avviato: Date.now() })
  const ferma = (c: Crono): Crono => (c.avviato ? { ...c, accumulato: tempo(c, Date.now()), avviato: null } : c)
  const azzera = (c: Crono): Crono => ({ ...c, avviato: null, accumulato: 0, giri: [] })

  function quanti(n: number) {
    const base = squadreIniziali(n)
    setCr((l) => base.map((s, i) => l[i] ?? nuovo(s)))
  }

  const singolo = cr.length === 1
  return (
    <>
      <h1>Cronometro</h1>
      <SceltaSquadre squadre={cr} onCambia={quanti} />
      {!singolo && (
        <div className="fila-pulsanti" style={{ marginBottom: 12 }}>
          <button className="pulsante piccolo" onClick={() => setCr((l) => l.map(avvia))}><Play size={18} aria-hidden /> Avvia tutti</button>
          <button className="pulsante secondario piccolo" onClick={() => setCr((l) => l.map(ferma))}><Pause size={18} aria-hidden /> Ferma tutti</button>
          <button className="pulsante leggero piccolo" onClick={() => setCr((l) => l.map(azzera))}><RotateCcw size={18} aria-hidden /> Azzera tutti</button>
        </div>
      )}
      {cr.map((c, i) => (
        <section key={i} className="scheda strumento" style={{ borderLeft: `6px solid ${c.colore}` }}>
          {!singolo && <NomeSquadra squadra={c} onNome={(nome) => cambia(i, (x) => ({ ...x, nome }))} />}
          <div className={`display-tempo ${singolo ? 'grande' : ''}`} aria-live="off">{formatoTempo(tempo(c, adesso))}</div>
          <div className="fila-pulsanti">
            {c.avviato
              ? <button className="pulsante" onClick={() => cambia(i, ferma)}><Pause size={20} aria-hidden /> Ferma</button>
              : <button className="pulsante" onClick={() => cambia(i, avvia)}><Play size={20} aria-hidden /> {c.accumulato ? 'Riprendi' : 'Avvia'}</button>}
            <button className="pulsante secondario" disabled={!c.avviato} onClick={() => cambia(i, (x) => ({ ...x, giri: [tempo(x, Date.now()), ...x.giri] }))}><Flag size={20} aria-hidden /> Giro</button>
            <button className="pulsante leggero" disabled={!c.accumulato && !c.avviato} onClick={() => cambia(i, azzera)}><RotateCcw size={20} aria-hidden /> Azzera</button>
          </div>
          {c.giri.length > 0 && (
            <ol className="giri" reversed>
              {c.giri.map((g, k) => <li key={k}>{formatoTempo(g)}{c.giri[k + 1] !== undefined && <span className="sotto"> · +{formatoTempo(g - c.giri[k + 1])}</span>}</li>)}
            </ol>
          )}
        </section>
      ))}
      <p className="sotto">Il cronometro continua anche se cambi pagina o blocchi il telefono.</p>
    </>
  )
}
