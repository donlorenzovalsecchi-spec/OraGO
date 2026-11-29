import { useEffect, useState } from 'react'
import { Eye, EyeOff, Shuffle } from 'lucide-react'
import AggiunteGioco from '../../components/AggiunteGioco'
import { Chips } from '../../components/Animazione'
import { INDOVINELLI, REBUS } from '../../lib/mazzi'
import { aCaso } from '../../lib/carte'
import { useAggiunte } from '../../lib/aggiunte'
import { leggi, scrivi } from '../../lib/strumenti'

type Tipo = 'indovinelli' | 'rebus'
const ETA: Record<string, 1 | 2 | 3> = { 'Piccoli (6–8)': 1, 'Medi (9–11)': 2, 'Grandi (12+)': 3 }
const NOMI_ETA = Object.keys(ETA)
const TIPI_REBUS = [...new Set(REBUS.map((r) => r.tipo))]
interface Carta { chiave: string; domanda: string; soluzione: string; nota: string; emoji: boolean }

/** Indovinelli per età e rebus con le emoji: la soluzione resta nascosta finché non la mostri */
export default function Indovinelli() {
  const [tipo, setTipo] = useState<Tipo>(() => leggi('indovinelli.tipo', 'indovinelli' as Tipo))
  const [eta, setEta] = useState<string[]>(() => leggi('indovinelli.eta', NOMI_ETA))
  const [tipiRebus, setTipiRebus] = useState<string[]>(() => leggi('indovinelli.rebus', TIPI_REBUS))
  const [usati, setUsati] = useState<string[]>(() => leggi('indovinelli.usati', [] as string[]))
  const [carta, setCarta] = useState<Carta | null>(null)
  const [vedi, setVedi] = useState(false)
  const [fatti, setFatti] = useState(0)
  useEffect(() => { scrivi('indovinelli.tipo', tipo); scrivi('indovinelli.eta', eta); scrivi('indovinelli.rebus', tipiRebus); scrivi('indovinelli.usati', usati) }, [tipo, eta, tipiRebus, usati])
  const aggiunte = useAggiunte('indovinelli')

  const livelli = (eta.length ? eta : NOMI_ETA).map((e) => ETA[e])
  const mazzo: Carta[] = tipo === 'indovinelli'
    ? [...INDOVINELLI, ...aggiunte.lista.map((a) => ({ domanda: a.testo, soluzione: a.simile ?? '', livello: (a.livello ?? 2) as 1 | 2 | 3 }))]
      .filter((i) => livelli.includes(i.livello))
      .map((i) => ({ chiave: i.domanda, domanda: i.domanda, soluzione: i.soluzione, nota: NOMI_ETA[i.livello - 1], emoji: false }))
    : REBUS.filter((r) => (tipiRebus.length ? tipiRebus : TIPI_REBUS).includes(r.tipo))
      .map((r) => ({ chiave: r.emoji, domanda: r.emoji, soluzione: r.soluzione, nota: r.tipo, emoji: true }))
  const nonUsati = mazzo.filter((c) => !usati.includes(c.chiave))

  function pesca() {
    const elenco = nonUsati.length ? nonUsati : mazzo
    if (!elenco.length) return
    const c = aCaso(elenco)
    setUsati(nonUsati.length ? [...usati, c.chiave] : [c.chiave])
    setCarta(c); setVedi(false); setFatti((n) => n + 1)
  }

  return (
    <>
      <h1>Indovinelli e rebus</h1>
      <div className="schede-giorni a-capo">
        <button type="button" aria-pressed={tipo === 'indovinelli'} onClick={() => { setTipo('indovinelli'); setCarta(null) }}>Indovinelli</button>
        <button type="button" aria-pressed={tipo === 'rebus'} onClick={() => { setTipo('rebus'); setCarta(null) }}>Rebus con le emoji</button>
      </div>

      {carta && (
        <section className="scheda criterio-segreto" aria-live="polite">
          <p className="sotto" style={{ marginTop: 0 }}>{carta.nota} · n. {fatti}</p>
          <p className={carta.emoji ? 'rebus-emoji' : 'criterio-testo'}>{carta.domanda}</p>
          {vedi
            ? <p className="carta-parola" style={{ fontSize: '1.5rem', color: 'var(--accento-testo)' }}>{carta.soluzione}</p>
            : <p className="sotto">Leggilo ad alta voce e lascia pensare: chi crede di saperlo alza la mano.</p>}
          <button type="button" className="pulsante leggero" onClick={() => setVedi(!vedi)}>
            {vedi ? <><EyeOff size={18} aria-hidden /> Nascondi la soluzione</> : <><Eye size={18} aria-hidden /> Mostra la soluzione</>}
          </button>
        </section>
      )}
      <button className="pulsante pieno lancia" onClick={pesca} disabled={!mazzo.length}><Shuffle size={22} aria-hidden /> {carta ? 'Un altro' : tipo === 'indovinelli' ? 'Pesca un indovinello' : 'Pesca un rebus'}</button>

      <section className="scheda">
        {tipo === 'indovinelli'
          ? <><h2>Per chi</h2><Chips opzioni={NOMI_ETA} scelte={eta} onCambia={setEta} /></>
          : <><h2>Che cosa</h2><Chips opzioni={TIPI_REBUS} scelte={tipiRebus} onCambia={setTipiRebus} /></>}
        <p className="sotto" style={{ marginBottom: 0 }}>
          {mazzo.length} {tipo === 'indovinelli' ? 'indovinelli' : 'rebus'}, {nonUsati.length} non ancora usati su questo telefono.
          {usati.length > 0 && <> <button type="button" className="pulsante leggero piccolo" onClick={() => setUsati([])}>Rimetti tutti</button></>}
        </p>
      </section>

      <details className="scheda">
        <summary><strong>Idee per giocare</strong></summary>
        <ul style={{ paddingLeft: 20, marginBottom: 0 }}>
          <li>A squadre: chi indovina per primo porta un punto alla sua squadra (usa il Segnapunti).</li>
          <li>Rebus: mostra lo schermo a tutti o ricopia le emoji su un cartellone.</li>
          <li>In coda o in attesa: un indovinello a testa finché non arriva il pullman!</li>
        </ul>
      </details>

      {tipo === 'indovinelli' && (
        <AggiunteGioco titolo="Indovinelli aggiunti da voi" {...aggiunte} etichetta="Indovinello" esempio="Es. Ha le ali ma non vola, sta in cortile e porta la palla…"
          simile etichettaSimile="Soluzione" esempioSimile="Es. Il canestro" livelli={{ 1: 'Piccoli (6–8)', 2: 'Medi (9–11)', 3: 'Grandi (12+)' }}
          mostra={(a) => `${a.testo} → ${a.simile}`} />
      )}
    </>
  )
}
