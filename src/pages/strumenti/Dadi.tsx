import { useEffect, useState } from 'react'
import { Dices, Minus, Plus } from 'lucide-react'
import { casuale, leggi, scrivi } from '../../lib/strumenti'

const FACCE = [2, 4, 6, 8, 10, 12, 20, 100]
const PUNTI: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }

/** Faccia del dado a 6 con i pallini; gli altri dadi mostrano il numero */
function Dado({ valore, facce }: { valore: number; facce: number }) {
  if (facce !== 6) return <div className="dado numero" aria-label={String(valore)}>{valore}</div>
  return (
    <div className="dado" role="img" aria-label={String(valore)}>
      {Array.from({ length: 9 }, (_, i) => <span key={i} className={PUNTI[valore].includes(i) ? 'pallino-dado' : ''} />)}
    </div>
  )
}

/** Dadi: quanti dadi e quante facce, estrazione casuale */
export default function Dadi() {
  const [quanti, setQuanti] = useState(() => leggi('dadi.quanti', 1))
  const [facce, setFacce] = useState(() => leggi('dadi.facce', 6))
  const [risultati, setRisultati] = useState<number[]>([])
  const [lancio, setLancio] = useState(0)
  const [altre, setAltre] = useState('')
  useEffect(() => { scrivi('dadi.quanti', quanti); scrivi('dadi.facce', facce) }, [quanti, facce])

  function lancia() {
    setRisultati(Array.from({ length: quanti }, () => casuale(facce)))
    setLancio((x) => x + 1)
    navigator.vibrate?.(40)
  }
  const totale = risultati.reduce((t, x) => t + x, 0)

  return (
    <>
      <h1>Dadi</h1>
      <section className="scheda">
        <div className="riga" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{ fontWeight: 600 }}>Dadi: {quanti}</span>
          <div className="fila-pulsanti">
            <button className="icona-btn" aria-label="Un dado in meno" disabled={quanti <= 1} onClick={() => { setQuanti(quanti - 1); setRisultati([]) }}><Minus size={20} /></button>
            <button className="icona-btn" aria-label="Un dado in più" disabled={quanti >= 10} onClick={() => { setQuanti(quanti + 1); setRisultati([]) }}><Plus size={20} /></button>
          </div>
        </div>
        <fieldset className="campo" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 600, marginBottom: 6 }}>Facce per dado</legend>
          <div className="fila-pulsanti">
            {FACCE.map((f) => (
              <button key={f} type="button" aria-pressed={facce === f} className={`pulsante piccolo ${facce === f ? '' : 'leggero'}`} onClick={() => { setFacce(f); setRisultati([]) }}>{f}</button>
            ))}
            <form className="riga" style={{ gap: 6 }} onSubmit={(e) => { e.preventDefault(); const n = Number(altre); if (n >= 2 && n <= 1000) { setFacce(n); setRisultati([]); setAltre('') } }}>
              <input aria-label="Altro numero di facce" type="number" inputMode="numeric" min={2} max={1000} placeholder="altro" value={altre} onChange={(e) => setAltre(e.target.value)} className="numero-corto" />
              <button className="pulsante leggero piccolo" disabled={!altre}>Ok</button>
            </form>
          </div>
        </fieldset>
      </section>

      <button className="pulsante pieno lancia" onClick={lancia}><Dices size={24} aria-hidden /> Lancia {quanti === 1 ? 'il dado' : `${quanti} dadi`} da {facce}</button>

      {risultati.length > 0 && (
        <section className="scheda" aria-live="polite">
          <div key={lancio} className="dadi rotola">
            {risultati.map((r, i) => <Dado key={i} valore={r} facce={facce} />)}
          </div>
          {risultati.length > 1 && <p className="totale-dadi">Totale: <strong>{totale}</strong></p>}
        </section>
      )}
    </>
  )
}
