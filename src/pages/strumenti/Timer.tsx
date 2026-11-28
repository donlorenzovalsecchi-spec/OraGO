import { useEffect, useRef, useState } from 'react'
import { BellRing, Pause, Play, RotateCcw } from 'lucide-react'
import SceltaSquadre, { NomeSquadra } from '../../components/SceltaSquadre'
import { formatoTempo, leggi, preparaAudio, scrivi, squadreIniziali, suonaAllarme, useSchermoAcceso, useTic, type SquadraStrumento } from '../../lib/strumenti'

interface Conto extends SquadraStrumento { durata: number; fine: number | null; resto: number; finito: boolean }

const PRESET = [30, 60, 120, 180, 300, 600]
const nuovo = (s: SquadraStrumento, durata = 60000): Conto => ({ ...s, durata, fine: null, resto: durata, finito: false })
const mancano = (c: Conto, adesso: number) => (c.fine ? Math.max(0, c.fine - adesso) : c.resto)
const etichetta = (s: number) => (s < 60 ? `${s} s` : `${s / 60} min`)

/** Timer (conto alla rovescia) singolo o uno per squadra, con suono e vibrazione alla fine */
export default function Timer() {
  const [tm, setTm] = useState<Conto[]>(() => leggi('timer', squadreIniziali(1).map((s) => nuovo(s))))
  const [min, setMin] = useState('')
  const [sec, setSec] = useState('')
  const corre = tm.some((c) => c.fine)
  const adesso = useTic(corre)
  useSchermoAcceso(corre)
  useEffect(() => scrivi('timer', tm), [tm])

  // Fine del conto: suona una volta sola
  const suonati = useRef(new Set<number>())
  useEffect(() => {
    tm.forEach((c, i) => {
      if (c.fine && c.fine <= adesso && !suonati.current.has(c.fine)) {
        suonati.current.add(c.fine)
        suonaAllarme()
        setTm((l) => l.map((x, j) => (j === i ? { ...x, fine: null, resto: 0, finito: true } : x)))
      }
    })
  })

  const cambia = (i: number, f: (c: Conto) => Conto) => setTm((l) => l.map((c, j) => (j === i ? f(c) : c)))
  const avvia = (c: Conto): Conto => (c.fine || c.resto <= 0 ? c : { ...c, fine: Date.now() + c.resto, finito: false })
  const ferma = (c: Conto): Conto => (c.fine ? { ...c, resto: mancano(c, Date.now()), fine: null } : c)
  const azzera = (c: Conto): Conto => ({ ...c, fine: null, resto: c.durata, finito: false })
  const imposta = (ms: number) => setTm((l) => l.map((c) => (c.fine ? c : { ...c, durata: ms, resto: ms, finito: false })))

  function quanti(n: number) {
    const base = squadreIniziali(n)
    setTm((l) => base.map((s, i) => l[i] ?? nuovo(s, l[0]?.durata)))
  }
  const singolo = tm.length === 1
  const durataScelta = (Number(min) || 0) * 60000 + (Number(sec) || 0) * 1000

  return (
    <>
      <h1>Timer</h1>
      <SceltaSquadre squadre={tm} onCambia={quanti} />
      <section className="scheda">
        <h2>Durata</h2>
        <div className="fila-pulsanti" style={{ marginBottom: 10 }}>
          {PRESET.map((s) => <button key={s} className="pulsante leggero piccolo" disabled={corre && singolo} onClick={() => imposta(s * 1000)}>{etichetta(s)}</button>)}
        </div>
        <form className="riga" onSubmit={(e) => { e.preventDefault(); if (durataScelta > 0) imposta(durataScelta) }}>
          <input aria-label="Minuti" type="number" inputMode="numeric" min={0} max={180} placeholder="min" value={min} onChange={(e) => setMin(e.target.value)} className="numero-corto" />
          <input aria-label="Secondi" type="number" inputMode="numeric" min={0} max={59} placeholder="sec" value={sec} onChange={(e) => setSec(e.target.value)} className="numero-corto" />
          <button className="pulsante secondario piccolo" disabled={durataScelta <= 0}>Imposta</button>
        </form>
        <p className="sotto" style={{ marginBottom: 0 }}>La durata vale per i timer fermi. Alla fine suona e vibra: tieni alto il volume.</p>
      </section>
      {!singolo && (
        <div className="fila-pulsanti" style={{ marginBottom: 12 }}>
          <button className="pulsante piccolo" onClick={() => { preparaAudio(); setTm((l) => l.map(avvia)) }}><Play size={18} aria-hidden /> Avvia tutti</button>
          <button className="pulsante secondario piccolo" onClick={() => setTm((l) => l.map(ferma))}><Pause size={18} aria-hidden /> Ferma tutti</button>
          <button className="pulsante leggero piccolo" onClick={() => setTm((l) => l.map(azzera))}><RotateCcw size={18} aria-hidden /> Azzera tutti</button>
        </div>
      )}
      {tm.map((c, i) => {
        const resto = mancano(c, adesso)
        return (
          <section key={i} className={`scheda strumento ${c.finito ? 'finito' : ''}`} style={{ borderLeft: `6px solid ${c.colore}` }}>
            {!singolo && <NomeSquadra squadra={c} onNome={(nome) => cambia(i, (x) => ({ ...x, nome }))} />}
            <div className={`display-tempo ${singolo ? 'grande' : ''}`}>{formatoTempo(resto, resto < 10000)}</div>
            <div className="barra-media" aria-hidden><div style={{ width: `${c.durata ? (resto / c.durata) * 100 : 0}%`, background: c.colore }} /></div>
            {c.finito && <p className="tempo-scaduto" role="alert"><BellRing size={20} aria-hidden /> Tempo scaduto!</p>}
            <div className="fila-pulsanti" style={{ marginTop: 10 }}>
              {c.fine
                ? <button className="pulsante" onClick={() => cambia(i, ferma)}><Pause size={20} aria-hidden /> Pausa</button>
                : <button className="pulsante" disabled={resto <= 0} onClick={() => { preparaAudio(); cambia(i, avvia) }}><Play size={20} aria-hidden /> {resto < c.durata ? 'Riprendi' : 'Avvia'}</button>}
              <button className="pulsante leggero" onClick={() => cambia(i, azzera)}><RotateCcw size={20} aria-hidden /> Ricomincia</button>
            </div>
          </section>
        )
      })}
    </>
  )
}
