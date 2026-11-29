import { useEffect, useRef, useState } from 'react'
import { Minus, Play, RotateCcw, Shuffle, Square } from 'lucide-react'
import AggiunteGioco from '../../components/AggiunteGioco'
import { Chips, Contatore, NomiGiocatori, elencoNomi } from '../../components/Animazione'
import { CATEGORIE_NCC, LETTERE_DIFFICILI, LETTERE_FACILI } from '../../lib/mazzi'
import { aCaso } from '../../lib/carte'
import { useAggiunte } from '../../lib/aggiunte'
import { formatoTempo, leggi, preparaAudio, scrivi, suonaAllarme, useSchermoAcceso, useTic } from '../../lib/strumenti'

const DURATE = [60, 90, 120, 180]

/** Nomi, cose, città: estrae la lettera, tiene il tempo e aiuta a contare i punti */
export default function NomiCose() {
  const aggiunte = useAggiunte('ncc')
  const tutte = [...CATEGORIE_NCC, ...aggiunte.lista.map((a) => a.testo)]
  const [categorie, setCategorie] = useState<string[]>(() => leggi('ncc.categorie', CATEGORIE_NCC.slice(0, 6)))
  const [difficili, setDifficili] = useState<boolean>(() => leggi('ncc.difficili', false))
  const [durata, setDurata] = useState<number>(() => leggi('ncc.durata', 90))
  const [uscite, setUscite] = useState<string[]>(() => leggi('ncc.uscite', [] as string[]))
  const [n, setN] = useState<number>(() => leggi('ncc.n', 4))
  const [nomi, setNomi] = useState<string>(() => leggi('ncc.nomi', ''))
  const [punti, setPunti] = useState<number[]>(() => leggi('ncc.punti', [] as number[]))
  const [fine, setFine] = useState<number | null>(null)
  const adesso = useTic(fine !== null)
  useSchermoAcceso(fine !== null)
  useEffect(() => {
    scrivi('ncc.categorie', categorie); scrivi('ncc.difficili', difficili); scrivi('ncc.durata', durata)
    scrivi('ncc.uscite', uscite); scrivi('ncc.n', n); scrivi('ncc.nomi', nomi); scrivi('ncc.punti', punti)
  }, [categorie, difficili, durata, uscite, n, nomi, punti])

  const resto = fine ? Math.max(0, fine - adesso) : durata * 1000
  const suonato = useRef(0)
  useEffect(() => { if (fine && resto <= 0 && suonato.current !== fine) { suonato.current = fine; suonaAllarme(); setFine(null) } }, [fine, resto])

  const lettere = difficili ? [...LETTERE_FACILI, 'Q', 'Z'] : LETTERE_FACILI
  const lettera = uscite[uscite.length - 1]
  function estrai() {
    const libere = lettere.filter((l) => !uscite.includes(l))
    const l = aCaso(libere.length ? libere : lettere)
    setUscite(libere.length ? [...uscite, l] : [l])
    navigator.vibrate?.(40)
  }
  const giocatori = elencoNomi(nomi, n)
  const segna = (i: number, d: number) => setPunti(giocatori.map((_, j) => (punti[j] ?? 0) + (j === i ? d : 0)))

  return (
    <>
      <h1>Nomi, cose, città</h1>
      <section className="scheda criterio-segreto" aria-live="polite">
        <p className="sotto" style={{ marginTop: 0 }}>{uscite.length ? `Lettera del giro ${uscite.length}` : 'Si parte!'}</p>
        <p className="lettera-grande">{lettera ?? '?'}</p>
        <div className="riga" style={{ justifyContent: 'center', gap: 12 }}>
          <strong className="numero-grande" style={{ color: fine && resto < 10000 ? 'var(--urgente)' : undefined }}>{formatoTempo(resto, false)}</strong>
          {fine
            ? <button className="pulsante leggero piccolo" onClick={() => setFine(null)}><Square size={16} aria-hidden /> Stop!</button>
            : <button className="pulsante piccolo" disabled={!lettera} onClick={() => { preparaAudio(); setFine(Date.now() + durata * 1000) }}><Play size={16} aria-hidden /> Via</button>}
        </div>
        {uscite.length > 1 && <p className="sotto" style={{ marginBottom: 0 }}>Già uscite: {uscite.slice(0, -1).join(' ')}</p>}
      </section>
      <button className="pulsante pieno lancia" onClick={() => { estrai(); setFine(null) }}><Shuffle size={22} aria-hidden /> Estrai una lettera</button>

      <section className="scheda">
        <h2>Colonne del foglio</h2>
        <p className="sotto">Ognuno scrive una parola per ogni colonna che inizia con la lettera estratta.</p>
        <Chips opzioni={tutte} scelte={categorie} onCambia={setCategorie} />
        <label className="riga" style={{ gap: 10, marginTop: 12, cursor: 'pointer' }}>
          <input type="checkbox" checked={difficili} onChange={(e) => setDifficili(e.target.checked)} style={{ width: 22, height: 22 }} />
          <span>Anche Q e Z (sempre esclusi {LETTERE_DIFFICILI.filter((l) => l !== 'Q' && l !== 'Z').join(', ')})</span>
        </label>
        <div className="schede-giorni a-capo" style={{ marginTop: 12 }}>
          {DURATE.map((d) => <button key={d} type="button" aria-pressed={durata === d} onClick={() => setDurata(d)}>{d < 120 ? `${d} s` : `${d / 60} min`}</button>)}
        </div>
        {uscite.length > 0 && <button className="pulsante leggero piccolo" onClick={() => setUscite([])}><RotateCcw size={16} aria-hidden /> Rimetti tutte le lettere</button>}
      </section>

      <section className="scheda">
        <h2>Punteggi</h2>
        <p className="sotto">Per ogni parola: <strong>10</strong> se l'hai scritta solo tu, <strong>5</strong> se anche un altro ha la stessa, <strong>0</strong> se è vuota o sbagliata. Variante «stop»: il primo che finisce tutte le colonne grida «Stop!» e si ferma il tempo.</p>
        <Contatore etichetta="Giocatori o squadre" valore={n} min={1} max={30} onCambia={setN} />
        <NomiGiocatori nomi={nomi} onCambia={setNomi} />
        <ul className="lista" style={{ marginTop: 8 }}>
          {giocatori.map((g, i) => (
            <li key={i} className="riga" style={{ gap: 6 }}>
              <span className="cresce" style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{g}</span>
              <button className="icona-btn" aria-label={`${g}: meno 5`} onClick={() => segna(i, -5)}><Minus size={18} /></button>
              <strong className="numero-grande" style={{ minWidth: '3ch' }}>{punti[i] ?? 0}</strong>
              <button className="pulsante piccolo" aria-label={`${g}: più 5`} onClick={() => segna(i, 5)}>+5</button>
              <button className="pulsante piccolo" aria-label={`${g}: più 10`} onClick={() => segna(i, 10)}>+10</button>
            </li>
          ))}
        </ul>
        {punti.some(Boolean) && <button className="pulsante leggero piccolo" onClick={() => setPunti([])}><RotateCcw size={16} aria-hidden /> Azzera i punti</button>}
      </section>

      <AggiunteGioco titolo="Colonne aggiunte da voi" {...aggiunte} etichetta="Nuova colonna" esempio="Es. Cose che si trovano in pullman" />
    </>
  )
}
