import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Ban, Check, Play, RotateCcw, SkipForward, Trophy } from 'lucide-react'
import SceltaSquadre, { NomeSquadra } from './SceltaSquadre'
import { formatoTempo, leggi, preparaAudio, scrivi, squadreIniziali, suonaAllarme, useSchermoAcceso, useTic, type SquadraStrumento } from '../lib/strumenti'

type Esito = 'presa' | 'passo' | 'vietata'
interface Squadra extends SquadraStrumento { punti: number }
interface Giocata<T> { carta: T; esito: Esito }

const DURATE = [45, 60, 90, 120]
const PUNTI: Record<Esito, number> = { presa: 1, passo: 0, vietata: -1 }

/**
 * Motore comune a mimo e parole vietate: le squadre giocano a turno contro il tempo,
 * ogni carta indovinata vale un punto, «passo» zero, la parola vietata ne toglie uno.
 */
export default function GaraACarte<T>({ chiave, mazzo, idMazzo, carta, nome, conVietata = false, impostazioni, grande = false }: {
  chiave: string
  /** Cambia quando cambiano le categorie: si rimescola il mazzo */
  idMazzo: string
  mazzo: () => T[]
  carta: (c: T) => ReactNode
  nome: (c: T) => string
  conVietata?: boolean
  impostazioni?: ReactNode
  grande?: boolean
}) {
  const [squadre, setSquadre] = useState<Squadra[]>(() => leggi(`${chiave}.squadre`, squadreIniziali(2).map((s) => ({ ...s, punti: 0 }))))
  const [durata, setDurata] = useState<number>(() => leggi(`${chiave}.durata`, 60))
  const [tocca, setTocca] = useState<number>(() => leggi(`${chiave}.tocca`, 0))
  const [fase, setFase] = useState<'pronti' | 'turno' | 'conti'>('pronti')
  const [carte, setCarte] = useState<T[]>([])
  const [carteDi, setCarteDi] = useState('')
  const [giocate, setGiocate] = useState<Giocata<T>[]>([])
  const [fine, setFine] = useState(0)
  const adesso = useTic(fase === 'turno')
  useSchermoAcceso(fase === 'turno')
  useEffect(() => { scrivi(`${chiave}.squadre`, squadre); scrivi(`${chiave}.durata`, durata); scrivi(`${chiave}.tocca`, tocca) }, [chiave, squadre, durata, tocca])

  const resto = Math.max(0, fine - adesso)
  const suonato = useRef(0)
  useEffect(() => {
    if (fase === 'turno' && resto <= 0 && suonato.current !== fine) { suonato.current = fine; suonaAllarme(); setFase('conti') }
  }, [fase, resto, fine])

  const squadra = squadre[tocca % squadre.length]

  function inizia() {
    preparaAudio()
    let m = carte.length > 3 && carteDi === idMazzo ? carte : mazzo()
    if (!m.length) return
    if (m.length < 2) m = [...m, ...mazzo()]
    setCarte(m); setCarteDi(idMazzo); setGiocate([]); setFine(Date.now() + durata * 1000); setFase('turno')
  }
  function segna(esito: Esito) {
    const [prima, ...altre] = carte
    setGiocate((g) => [...g, { carta: prima, esito }])
    setCarte(altre.length ? altre : mazzo())
    navigator.vibrate?.(esito === 'presa' ? 25 : [20, 60, 20])
  }
  const totale = giocate.reduce((s, g) => s + PUNTI[g.esito], 0)
  function conferma() {
    setSquadre((l) => l.map((s, i) => (i === tocca % l.length ? { ...s, punti: s.punti + totale } : s)))
    setTocca((t) => (t + 1) % squadre.length)
    setGiocate([]); setFase('pronti')
  }
  const cambiaEsito = (i: number) => setGiocate((l) => l.map((g, j) => {
    if (j !== i) return g
    const giro: Esito[] = conVietata ? ['presa', 'passo', 'vietata'] : ['presa', 'passo']
    return { ...g, esito: giro[(giro.indexOf(g.esito) + 1) % giro.length] }
  }))
  const quanti = (n: number) => setSquadre((l) => squadreIniziali(n).map((s, i) => l[i] ?? { ...s, punti: 0 }))

  if (fase === 'turno') {
    const attuale = carte[0]
    return (
      <>
        <div className="riga" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <span className="riga" style={{ gap: 8 }}><span className="pallino" style={{ background: squadra.colore }} aria-hidden /><strong>{squadra.nome}</strong></span>
          <strong className="numero-grande" style={{ color: resto < 10000 ? 'var(--urgente)' : undefined }}>{formatoTempo(resto, false)}</strong>
        </div>
        <section className={`scheda criterio-segreto ${grande ? 'carta-fronte' : ''}`} aria-live="polite">
          {attuale !== undefined && carta(attuale)}
        </section>
        <button className="pulsante pieno lancia" onClick={() => segna('presa')}><Check size={24} aria-hidden /> Indovinata! (+1)</button>
        <div className="fila-pulsanti" style={{ marginBottom: 16 }}>
          <button className="pulsante leggero cresce" onClick={() => segna('passo')}><SkipForward size={20} aria-hidden /> Passo</button>
          {conVietata && <button className="pulsante pericolo cresce" onClick={() => segna('vietata')}><Ban size={20} aria-hidden /> Detta vietata (−1)</button>}
        </div>
        <p className="sotto" style={{ textAlign: 'center' }}>Turno: {totale} {totale === 1 || totale === -1 ? 'punto' : 'punti'} · {giocate.filter((g) => g.esito === 'presa').length} indovinate</p>
        <button className="pulsante leggero pieno" onClick={() => setFase('conti')}>Ferma il turno</button>
      </>
    )
  }

  if (fase === 'conti') {
    return (
      <>
        <section className="scheda">
          <h2 style={{ marginTop: 0 }}>Fine del turno: {squadra.nome}</h2>
          <p className="sotto">Tocca una carta per correggere l'esito prima di segnare i punti.</p>
          {giocate.length === 0 ? <p>Nessuna carta giocata.</p> : (
            <ul className="lista">
              {giocate.map((g, i) => (
                <li key={i}><button type="button" className="riga" onClick={() => cambiaEsito(i)}
                  style={{ width: '100%', background: 'none', border: 0, padding: '8px 0', font: 'inherit', color: 'inherit', textAlign: 'left', cursor: 'pointer' }}>
                  <span className="cresce">{nome(g.carta)}</span>
                  <strong style={{ color: g.esito === 'presa' ? 'var(--accento-testo)' : g.esito === 'vietata' ? 'var(--urgente)' : 'var(--testo-2)' }}>
                    {g.esito === 'presa' ? '+1' : g.esito === 'vietata' ? '−1' : 'passo'}
                  </strong>
                </button></li>
              ))}
            </ul>
          )}
          <p style={{ marginBottom: 0 }}><strong>Totale del turno: {totale > 0 ? `+${totale}` : totale}</strong></p>
        </section>
        <button className="pulsante pieno lancia" onClick={conferma}><Trophy size={22} aria-hidden /> Segna e passa alla squadra dopo</button>
      </>
    )
  }

  return (
    <>
      {impostazioni}
      <section className="scheda">
        <h2>Squadre e tempo</h2>
        <SceltaSquadre squadre={squadre} onCambia={quanti} min={1} max={8} etichetta="Squadre" />
        <ul className="lista">
          {squadre.map((s, i) => (
            <li key={i} className="riga" style={{ gap: 8 }}>
              <NomeSquadra squadra={s} onNome={(n) => setSquadre((l) => l.map((x, j) => (j === i ? { ...x, nome: n } : x)))} />
              <strong className="numero-grande">{s.punti}</strong>
            </li>
          ))}
        </ul>
        <div className="schede-giorni a-capo" style={{ marginTop: 12 }}>
          {DURATE.map((d) => <button key={d} type="button" aria-pressed={durata === d} onClick={() => setDurata(d)}>{d} s</button>)}
        </div>
        {squadre.some((s) => s.punti) && (
          <button type="button" className="pulsante leggero piccolo" style={{ marginTop: 12 }}
            onClick={() => { setSquadre((l) => l.map((s) => ({ ...s, punti: 0 }))); setTocca(0) }}><RotateCcw size={16} aria-hidden /> Azzera i punti</button>
        )}
      </section>
      <button className="pulsante pieno lancia" onClick={inizia}><Play size={22} aria-hidden /> Tocca a: {squadra.nome}</button>
    </>
  )
}
