import { useEffect, useMemo, useState } from 'react'
import { Brain, Eye, EyeOff, Minus, PartyPopper, Plus, RotateCcw, Shuffle } from 'lucide-react'
import { CRITERI, LIVELLI, TIPI, pescaIndice, type Criterio, type Livello, type TipoCriterio } from '../../lib/psicologo'
import { useAggiunte } from '../../lib/aggiunte'
import AggiunteGioco from '../../components/AggiunteGioco'
import { formatoTempo, leggi, scrivi } from '../../lib/strumenti'

type Fase = 'prepara' | 'mostra' | 'gioco' | 'fine'
interface Partita { criterio: Criterio; inizio: number; fine: number | null; domande: number; tentativi: number; indovinato: boolean }

/** Gioco dello psicologo: il gruppo sceglie in segreto un criterio per rispondere, lo psicologo lo deve scoprire */
export default function Psicologo() {
  const [livelli, setLivelli] = useState<Livello[]>(() => leggi('psicologo.livelli', [1, 2] as Livello[]))
  const aggiunte = useAggiunte('psicologo')
  const [usati, setUsati] = useState<string[]>(() => leggi('psicologo.usati', [] as string[]))
  const [fase, setFase] = useState<Fase>(() => leggi('psicologo.fase', 'prepara' as Fase))
  const [partita, setPartita] = useState<Partita | null>(() => leggi('psicologo.partita', null as Partita | null))
  const [sbircia, setSbircia] = useState(false)
  const [adesso, setAdesso] = useState(() => Date.now())

  useEffect(() => {
    scrivi('psicologo.livelli', livelli); scrivi('psicologo.usati', usati)
    scrivi('psicologo.fase', fase); scrivi('psicologo.partita', partita)
  }, [livelli, usati, fase, partita])

  // I criteri scritti prima solo sul telefono passano nel database, poi si tolgono dal telefono
  useEffect(() => {
    const vecchi = leggi('psicologo.miei', [] as string[])
    if (!vecchi.length) return
    void Promise.all(vecchi.map((testo) => aggiunte.aggiungi({ testo, categoria: 'Come si risponde', livello: 2 })))
      .then((esiti) => { if (esiti.every(Boolean) || navigator.onLine) scrivi('psicologo.miei', []) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Orologio della partita
  useEffect(() => {
    if (fase !== 'gioco') return
    const t = setInterval(() => setAdesso(Date.now()), 500)
    return () => clearInterval(t)
  }, [fase])

  const disponibili = useMemo(() => [
    ...CRITERI.filter((c) => livelli.includes(c.livello)),
    ...aggiunte.lista
      .map((a): Criterio => ({ testo: a.testo, livello: (a.livello ?? 2) as Livello, tipo: (TIPI.includes(a.categoria as TipoCriterio) ? a.categoria : 'Come si risponde') as TipoCriterio }))
      .filter((c) => livelli.includes(c.livello)),
  ], [livelli, aggiunte.lista])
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

          <AggiunteGioco titolo="Criteri aggiunti da voi" {...aggiunte} etichetta="Nuovo criterio" esempio="Es. si risponde come il proprio animatore"
            categorie={TIPI} etichettaCategoria="Tipo" livelli={LIVELLI} />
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
