import { useEffect, useMemo, useState } from 'react'
import { Brain, Eye, EyeOff, Minus, PartyPopper, Plus, RotateCcw, Shuffle, Trash2 } from 'lucide-react'
import { CRITERI, LIVELLI, pescaIndice, type Criterio, type Livello } from '../../lib/psicologo'
import { formatoTempo, leggi, scrivi } from '../../lib/strumenti'

type Fase = 'prepara' | 'mostra' | 'gioco' | 'fine'
interface Partita { criterio: Criterio; inizio: number; fine: number | null; domande: number; tentativi: number; indovinato: boolean }

/** Gioco dello psicologo: il gruppo sceglie in segreto un criterio per rispondere, lo psicologo lo deve scoprire */
export default function Psicologo() {
  const [livelli, setLivelli] = useState<Livello[]>(() => leggi('psicologo.livelli', [1, 2] as Livello[]))
  const [miei, setMiei] = useState<string[]>(() => leggi('psicologo.miei', [] as string[]))
  const [usati, setUsati] = useState<string[]>(() => leggi('psicologo.usati', [] as string[]))
  const [fase, setFase] = useState<Fase>(() => leggi('psicologo.fase', 'prepara' as Fase))
  const [partita, setPartita] = useState<Partita | null>(() => leggi('psicologo.partita', null as Partita | null))
  const [nuovo, setNuovo] = useState('')
  const [sbircia, setSbircia] = useState(false)
  const [adesso, setAdesso] = useState(() => Date.now())

  useEffect(() => {
    scrivi('psicologo.livelli', livelli); scrivi('psicologo.miei', miei); scrivi('psicologo.usati', usati)
    scrivi('psicologo.fase', fase); scrivi('psicologo.partita', partita)
  }, [livelli, miei, usati, fase, partita])

  // Orologio della partita
  useEffect(() => {
    if (fase !== 'gioco') return
    const t = setInterval(() => setAdesso(Date.now()), 500)
    return () => clearInterval(t)
  }, [fase])

  const disponibili = useMemo(() => [
    ...CRITERI.filter((c) => livelli.includes(c.livello)),
    ...miei.map((testo): Criterio => ({ testo, livello: 2, tipo: 'Come si risponde' })),
  ], [livelli, miei])
  const nonUsati = disponibili.filter((c) => !usati.includes(c.testo))

  function pesca() {
    // Senza ripetere finché ce ne sono: finiti tutti, si ricomincia
    const elenco = nonUsati.length ? nonUsati : disponibili
    if (!elenco.length) return
    const criterio = elenco[pescaIndice(elenco.length)]
    setUsati(nonUsati.length ? [...usati, criterio.testo] : [criterio.testo])
    setPartita({ criterio, inizio: 0, fine: null, domande: 0, tentativi: 0, indovinato: false })
    setFase('mostra')
    navigator.vibrate?.(40)
  }

  function cambiaLivello(l: Livello) {
    const n = livelli.includes(l) ? livelli.filter((x) => x !== l) : [...livelli, l].sort()
    setLivelli(n.length ? n : [l])
  }

  const aggiorna = (p: Partial<Partita>) => partita && setPartita({ ...partita, ...p })
  const finisci = (indovinato: boolean) => { aggiorna({ fine: Date.now(), indovinato }); setFase('fine'); setSbircia(false) }
  const durata = partita ? (partita.fine ?? adesso) - partita.inizio : 0

  return (
    <>
      <h1>Gioco dello psicologo</h1>

      {fase === 'prepara' && (
        <>
          <details className="scheda">
            <summary><strong>Come si gioca</strong></summary>
            <ol style={{ paddingLeft: 20, marginBottom: 0 }}>
              <li>Si sceglie lo «psicologo», che si allontana in modo da non sentire.</li>
              <li>L'animatore pesca un criterio segreto e lo mostra al gruppo, poi copre lo schermo.</li>
              <li>Lo psicologo torna e fa domande a chi vuole (es. «Qual è il tuo cibo preferito?»). Tutti rispondono seguendo il criterio.</li>
              <li>Quando pensa di aver capito, prova a indovinare. Vince se scopre il criterio.</li>
            </ol>
          </details>

          <section className="scheda">
            <h2>Difficoltà</h2>
            <div className="fila-pulsanti">
              {([1, 2, 3] as Livello[]).map((l) => (
                <button key={l} type="button" aria-pressed={livelli.includes(l)} className={`pulsante piccolo ${livelli.includes(l) ? '' : 'leggero'}`} onClick={() => cambiaLivello(l)}>{LIVELLI[l]}</button>
              ))}
            </div>
            <p className="sotto" style={{ marginBottom: 0 }}>
              {disponibili.length} criteri, {nonUsati.length} non ancora usati su questo telefono.
              {usati.length > 0 && <> <button type="button" className="pulsante leggero piccolo" onClick={() => setUsati([])}>Rimetti tutti</button></>}
            </p>
          </section>

          <button className="pulsante pieno lancia" onClick={pesca} disabled={!disponibili.length}><Shuffle size={24} aria-hidden /> Pesca un criterio segreto</button>

          <details className="scheda">
            <summary><strong>I miei criteri</strong> <span className="sotto">({miei.length})</span></summary>
            <p className="sotto">Aggiungi criteri vostri: restano su questo telefono e vengono pescati insieme agli altri.</p>
            {miei.length > 0 && (
              <ul className="lista">
                {miei.map((m) => (
                  <li key={m} className="riga"><span className="cresce">{m}</span>
                    <button className="icona-btn" aria-label={`Togli: ${m}`} onClick={() => setMiei(miei.filter((x) => x !== m))}><Trash2 size={18} /></button></li>
                ))}
              </ul>
            )}
            <form className="fila-pulsanti" style={{ marginTop: 8 }} onSubmit={(e) => { e.preventDefault(); const t = nuovo.trim(); if (t && !miei.includes(t)) setMiei([...miei, t]); setNuovo('') }}>
              <input aria-label="Nuovo criterio" placeholder="Es. si risponde come il proprio animatore" value={nuovo} onChange={(e) => setNuovo(e.target.value)} maxLength={200}
                style={{ flex: 1, minWidth: 0, minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }} />
              <button className="pulsante piccolo" disabled={!nuovo.trim()}><Plus size={18} aria-hidden /> Aggiungi</button>
            </form>
          </details>
        </>
      )}

      {fase === 'mostra' && partita && (
        <>
          <section className="scheda criterio-segreto" aria-live="polite">
            <p className="sotto" style={{ marginTop: 0 }}>Criterio segreto · {LIVELLI[partita.criterio.livello]} · {partita.criterio.tipo}</p>
            <p className="criterio-testo">{partita.criterio.testo}</p>
            <p className="sotto" style={{ marginBottom: 0 }}>Mostralo al gruppo mentre lo psicologo è lontano.</p>
          </section>
          <button className="pulsante pieno lancia" onClick={() => { aggiorna({ inizio: Date.now() }); setAdesso(Date.now()); setFase('gioco') }}>
            <EyeOff size={22} aria-hidden /> Copri e chiama lo psicologo
          </button>
          <div className="fila-pulsanti">
            <button className="pulsante leggero" onClick={pesca}><Shuffle size={18} aria-hidden /> Pescane un altro</button>
            <button className="pulsante leggero" onClick={() => setFase('prepara')}>Indietro</button>
          </div>
        </>
      )}

      {fase === 'gioco' && partita && (
        <>
          <section className="scheda criterio-segreto">
            {sbircia
              ? <p className="criterio-testo">{partita.criterio.testo}</p>
              : <p className="criterio-testo coperto" aria-label="Criterio nascosto"><Brain size={40} aria-hidden /> Criterio nascosto</p>}
            <button type="button" className="pulsante leggero piccolo" style={{ touchAction: 'none', userSelect: 'none' }}
              onPointerDown={() => setSbircia(true)} onPointerUp={() => setSbircia(false)} onPointerLeave={() => setSbircia(false)} onPointerCancel={() => setSbircia(false)}
              onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setSbircia(true)} onKeyUp={() => setSbircia(false)}>
              <Eye size={18} aria-hidden /> Tieni premuto per sbirciare
            </button>
          </section>

          <section className="scheda">
            <div className="riga" style={{ justifyContent: 'space-between' }}>
              <span>Tempo</span><strong className="numero-grande">{formatoTempo(durata, false)}</strong>
            </div>
            <div className="riga" style={{ justifyContent: 'space-between', marginTop: 12 }}>
              <span>Domande</span>
              <div className="riga" style={{ gap: 8 }}>
                <button className="icona-btn" aria-label="Una domanda in meno" disabled={!partita.domande} onClick={() => aggiorna({ domande: partita.domande - 1 })}><Minus size={20} /></button>
                <strong className="numero-grande" aria-live="polite">{partita.domande}</strong>
                <button className="pulsante" aria-label="Una domanda in più" onClick={() => { aggiorna({ domande: partita.domande + 1 }); navigator.vibrate?.(20) }}><Plus size={22} /></button>
              </div>
            </div>
            <div className="riga" style={{ justifyContent: 'space-between', marginTop: 12 }}>
              <span>Tentativi sbagliati</span>
              <div className="riga" style={{ gap: 8 }}>
                <button className="icona-btn" aria-label="Un tentativo in meno" disabled={!partita.tentativi} onClick={() => aggiorna({ tentativi: partita.tentativi - 1 })}><Minus size={20} /></button>
                <strong className="numero-grande">{partita.tentativi}</strong>
                <button className="icona-btn" aria-label="Un tentativo in più" onClick={() => aggiorna({ tentativi: partita.tentativi + 1 })}><Plus size={20} /></button>
              </div>
            </div>
          </section>

          <button className="pulsante pieno lancia" onClick={() => finisci(true)}><PartyPopper size={22} aria-hidden /> Ha indovinato!</button>
          <button className="pulsante leggero pieno" onClick={() => finisci(false)}>Si arrende: svela il criterio</button>
        </>
      )}

      {fase === 'fine' && partita && (
        <>
          <section className="scheda criterio-segreto" aria-live="polite">
            <h2 style={{ marginTop: 0 }}>{partita.indovinato ? 'Indovinato!' : 'Ecco il criterio'}</h2>
            <p className="criterio-testo">{partita.criterio.testo}</p>
            <p style={{ marginBottom: 0 }}>
              {partita.domande} {partita.domande === 1 ? 'domanda' : 'domande'} · {formatoTempo(durata, false)}
              {partita.tentativi > 0 && ` · ${partita.tentativi} ${partita.tentativi === 1 ? 'tentativo sbagliato' : 'tentativi sbagliati'}`}
            </p>
          </section>
          <button className="pulsante pieno lancia" onClick={pesca}><Shuffle size={22} aria-hidden /> Nuova partita</button>
          <button className="pulsante leggero pieno" onClick={() => { setPartita(null); setFase('prepara') }}><RotateCcw size={18} aria-hidden /> Torna alle impostazioni</button>
        </>
      )}
    </>
  )
}
