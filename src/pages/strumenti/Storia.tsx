import { useEffect, useRef, useState } from 'react'
import { BookOpen, Play, Shuffle, Square, Zap } from 'lucide-react'
import AggiunteGioco from '../../components/AggiunteGioco'
import { STORIA } from '../../lib/mazzi'
import { aCaso } from '../../lib/carte'
import { useAggiunte } from '../../lib/aggiunte'
import { formatoTempo, leggi, preparaAudio, scrivi, suonaAllarme, useTic } from '../../lib/strumenti'

const TIPI = Object.keys(STORIA)
const CARTE = ['Inizio', 'Personaggio', 'Luogo', 'Oggetto'] as const
const SECONDI = [20, 30, 45, 60]
type Pescate = Partial<Record<string, string>>

/** Storia a più voci: si pescano inizio, personaggio, luogo e oggetto, poi ognuno continua a turno */
export default function Storia() {
  const aggiunte = useAggiunte('storia')
  const mazzo = (t: string) => [...STORIA[t], ...aggiunte.lista.filter((a) => a.categoria === t).map((a) => a.testo)]
  const [carte, setCarte] = useState<Pescate>(() => leggi('storia.carte', {} as Pescate))
  const [imprevisti, setImprevisti] = useState<string[]>(() => leggi('storia.imprevisti', [] as string[]))
  const [secondi, setSecondi] = useState<number>(() => leggi('storia.secondi', 30))
  const [turno, setTurno] = useState(0)
  const [fine, setFine] = useState<number | null>(null)
  const adesso = useTic(fine !== null)
  useEffect(() => { scrivi('storia.carte', carte); scrivi('storia.imprevisti', imprevisti); scrivi('storia.secondi', secondi) }, [carte, imprevisti, secondi])
  const resto = fine ? Math.max(0, fine - adesso) : secondi * 1000
  const suonato = useRef(0)
  useEffect(() => { if (fine && resto <= 0 && suonato.current !== fine) { suonato.current = fine; suonaAllarme(); setFine(null) } }, [fine, resto])

  const nuova = () => { setCarte(Object.fromEntries(CARTE.map((t) => [t, aCaso(mazzo(t))]))); setImprevisti([]); setTurno(0) }
  const passa = () => { preparaAudio(); setTurno((t) => t + 1); setFine(Date.now() + secondi * 1000) }

  return (
    <>
      <h1>Storia a più voci</h1>
      {carte.Inizio ? (
        <section className="scheda">
          {CARTE.map((t) => (
            <div key={t} className="carta-storia">
              <span className="sotto">{t}</span>
              <button type="button" className="carta-storia-testo" onClick={() => setCarte({ ...carte, [t]: aCaso(mazzo(t)) })} aria-label={`${t}: ${carte[t]}. Tocca per cambiare`}>
                {carte[t]}
              </button>
            </div>
          ))}
          <p className="sotto" style={{ marginBottom: 0 }}>Tocca una carta per cambiarla.</p>
          {imprevisti.map((im, i) => <p key={i} className="imprevisto"><Zap size={18} aria-hidden /> Imprevisto: {im}</p>)}
        </section>
      ) : (
        <p className="sotto">Si pescano quattro carte: l'inizio, un personaggio, un luogo e un oggetto. Il primo racconta usando l'inizio, poi a turno ognuno continua la storia, mettendoci dentro le carte.</p>
      )}
      <button className="pulsante pieno lancia" onClick={nuova}><Shuffle size={22} aria-hidden /> {carte.Inizio ? 'Nuova storia' : 'Pesca le carte'}</button>

      {carte.Inizio && (
        <>
          <button className="pulsante pericolo pieno" style={{ marginBottom: 16 }} onClick={() => { setImprevisti([...imprevisti, aCaso(mazzo('Imprevisto'))]); navigator.vibrate?.([60, 40, 60]) }}><Zap size={20} aria-hidden /> Imprevisto!</button>
          <section className="scheda">
            <div className="riga" style={{ justifyContent: 'space-between' }}>
              <span>{turno ? `Narratore n. ${turno}` : 'Tempo a testa'}</span>
              <strong className="numero-grande" style={{ color: fine && resto < 5000 ? 'var(--urgente)' : undefined }}>{formatoTempo(resto, false)}</strong>
            </div>
            {!fine && (
              <div className="schede-giorni a-capo" style={{ marginTop: 8 }}>
                {SECONDI.map((s) => <button key={s} type="button" aria-pressed={secondi === s} onClick={() => setSecondi(s)}>{s} s</button>)}
              </div>
            )}
            <div className="fila-pulsanti" style={{ marginTop: 8 }}>
              <button className="pulsante" onClick={passa}><Play size={18} aria-hidden /> {turno ? 'Tocca al prossimo' : 'Inizia il primo'}</button>
              {fine && <button className="pulsante leggero" onClick={() => setFine(null)}><Square size={18} aria-hidden /> Ferma</button>}
            </div>
          </section>
        </>
      )}

      <details className="scheda">
        <summary><strong>Idee per giocare</strong></summary>
        <ul style={{ paddingLeft: 20, marginBottom: 0 }}>
          <li>Una frase a testa, oppure 30 secondi a testa con il timer.</li>
          <li>Ogni tanto l'animatore tocca «Imprevisto!» e chi racconta deve inserirlo subito.</li>
          <li>Variante «parola per parola»: ognuno aggiunge una sola parola. Fa ridere tantissimo!</li>
          <li>Alla fine, chi vuole riassume la storia; i piccoli possono disegnarla.</li>
        </ul>
        <p className="sotto" style={{ marginBottom: 0 }}><BookOpen size={14} aria-hidden /> {TIPI.reduce((n, t) => n + mazzo(t).length, 0)} carte in tutto.</p>
      </details>
      <AggiunteGioco titolo="Carte aggiunte da voi" {...aggiunte} etichetta="Nuova carta" esempio="Es. un animatore con le scarpe spaiate" categorie={TIPI} etichettaCategoria="Tipo di carta" />
    </>
  )
}
