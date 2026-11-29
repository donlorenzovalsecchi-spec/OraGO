import { useEffect, useRef, useState } from 'react'
import { Minus, Music, Play, Plus, Square } from 'lucide-react'
import { GESTI_ORCHESTRA, aCaso } from '../../lib/carte'
import { useAggiunte } from '../../lib/aggiunte'
import AggiunteGioco from '../../components/AggiunteGioco'
import { formatoTempo, leggi, preparaAudio, scrivi, suonaAllarme, useSchermoAcceso, useTic } from '../../lib/strumenti'

const DURATE = [60, 120, 180, 300]
const OGNI = [0, 10, 15, 20, 30]

/** Capo d'orchestra: tutti copiano i gesti del capo, chi sta al centro deve scoprire chi è */
export default function CapoOrchestra() {
  const [durata, setDurata] = useState<number>(() => leggi('orchestra.durata', 180))
  const [ogni, setOgni] = useState<number>(() => leggi('orchestra.ogni', 15))
  const [tentativi, setTentativi] = useState(3)
  const aggiunte = useAggiunte('orchestra')
  const gesti = [...GESTI_ORCHESTRA, ...aggiunte.lista.map((a) => a.testo)]
  const [fine, setFine] = useState<number | null>(null)
  const [gesto, setGesto] = useState(() => aCaso(GESTI_ORCHESTRA))
  const [cambi, setCambi] = useState(0)
  const adesso = useTic(fine !== null)
  useSchermoAcceso(fine !== null)
  useEffect(() => { scrivi('orchestra.durata', durata); scrivi('orchestra.ogni', ogni) }, [durata, ogni])

  const resto = fine ? Math.max(0, fine - adesso) : durata * 1000
  const suonato = useRef(0)
  useEffect(() => { if (fine && resto <= 0 && suonato.current !== fine) { suonato.current = fine; suonaAllarme(); setFine(null) } }, [fine, resto])

  function prossimo() {
    let g = aCaso(gesti)
    while (g === gesto) g = aCaso(gesti)
    setGesto(g); setCambi((c) => c + 1); navigator.vibrate?.(40)
  }
  // Suggerimento automatico di cambio gesto (vibra) ogni tot secondi
  const ultimoCambio = useRef(0)
  useEffect(() => {
    if (!fine || !ogni) return
    const passati = Math.floor((durata * 1000 - resto) / (ogni * 1000))
    if (passati > ultimoCambio.current) { ultimoCambio.current = passati; prossimo() }
  })

  function avvia() {
    preparaAudio(); ultimoCambio.current = 0; setCambi(0); setTentativi(3)
    setFine(Date.now() + durata * 1000)
  }

  return (
    <>
      <h1>Capo d'orchestra</h1>
      <details className="scheda">
        <summary><strong>Come si gioca</strong></summary>
        <ol style={{ paddingLeft: 20, marginBottom: 0 }}>
          <li>Tutti in cerchio. Uno, l'«investigatore», esce e non deve vedere.</li>
          <li>Si sceglie in silenzio il «capo d'orchestra».</li>
          <li>Il capo inizia un gesto (es. suonare la chitarra) e tutti lo copiano. Ogni tanto il capo cambia gesto, di nascosto, e tutti lo seguono subito.</li>
          <li>L'investigatore rientra al centro e ha 3 tentativi per scoprire chi è il capo, prima che finisca il tempo.</li>
          <li>Trucco: non guardate tutti il capo, ma un compagno che lo sta già copiando!</li>
        </ol>
      </details>

      <section className="scheda criterio-segreto" aria-live="polite">
        <p className="sotto" style={{ marginTop: 0 }}>Gesto per il capo{cambi > 0 ? ` · cambio ${cambi}` : ''}</p>
        <p className="carta-parola">{gesto}</p>
        <button className="pulsante leggero" onClick={prossimo}><Music size={18} aria-hidden /> Prossimo gesto</button>
        <p className="sotto" style={{ marginBottom: 0 }}>{gesti.length} gesti. Il telefono lo tiene un animatore vicino al capo e gli suggerisce sottovoce.</p>
      </section>

      <section className="scheda">
        <div className="riga" style={{ justifyContent: 'space-between' }}>
          <span>Tempo</span><strong className="numero-grande" style={{ color: fine && resto < 15000 ? 'var(--urgente)' : undefined }}>{formatoTempo(resto, false)}</strong>
        </div>
        {!fine && (
          <>
            <div className="schede-giorni a-capo" style={{ marginTop: 8 }}>
              {DURATE.map((d) => <button key={d} type="button" aria-pressed={durata === d} onClick={() => setDurata(d)}>{d / 60} min</button>)}
            </div>
            <p className="sotto" style={{ margin: '12px 0 6px' }}>Nuovo gesto in automatico (vibra):</p>
            <div className="schede-giorni a-capo">
              {OGNI.map((o) => <button key={o} type="button" aria-pressed={ogni === o} onClick={() => setOgni(o)}>{o ? `ogni ${o} s` : 'mai'}</button>)}
            </div>
          </>
        )}
        <div className="riga" style={{ justifyContent: 'space-between', marginTop: 16 }}>
          <span>Tentativi rimasti</span>
          <div className="riga" style={{ gap: 8 }}>
            <button className="icona-btn" aria-label="Un tentativo in meno" disabled={!tentativi} onClick={() => { setTentativi(tentativi - 1); navigator.vibrate?.(60) }}><Minus size={20} /></button>
            <strong className="numero-grande" style={{ color: tentativi === 0 ? 'var(--urgente)' : undefined }}>{tentativi}</strong>
            <button className="icona-btn" aria-label="Un tentativo in più" disabled={tentativi >= 5} onClick={() => setTentativi(tentativi + 1)}><Plus size={20} /></button>
          </div>
        </div>
        {tentativi === 0 && <p style={{ marginBottom: 0 }}><strong>Tentativi finiti: il capo d'orchestra ha vinto!</strong></p>}
      </section>

      {fine
        ? <button className="pulsante leggero pieno lancia" onClick={() => setFine(null)}><Square size={20} aria-hidden /> Ferma</button>
        : <button className="pulsante pieno lancia" onClick={avvia}><Play size={22} aria-hidden /> Via! (l'investigatore rientra)</button>}

      <AggiunteGioco titolo="Gesti aggiunti da voi" {...aggiunte} etichetta="Nuovo gesto" esempio="Es. fare il bans del cocomero" />
    </>
  )
}
