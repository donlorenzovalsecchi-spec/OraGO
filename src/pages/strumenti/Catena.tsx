import { useEffect, useRef, useState } from 'react'
import { Check, Play, RotateCcw, Settings, Skull, Undo2 } from 'lucide-react'
import AggiunteGioco from '../../components/AggiunteGioco'
import { Contatore, NomiGiocatori, elencoNomi } from '../../components/Animazione'
import { CATEGORIE_CATENA, MODI_CATENA } from '../../lib/mazzi'
import { CATEGORIE_MIMO, CATEGORIE_VENTI, aCaso } from '../../lib/carte'
import { useAggiunte } from '../../lib/aggiunte'
import { leggi, preparaAudio, scrivi, suonaAllarme, useSchermoAcceso, useTic } from '../../lib/strumenti'

type Modo = keyof typeof MODI_CATENA
const MODI = Object.keys(MODI_CATENA) as Modo[]
const SECONDI = [5, 8, 10, 15]
// Parole di partenza: cose semplici prese dagli altri mazzi (una parola sola)
const PAROLE = [...new Set([...Object.values(CATEGORIE_VENTI).flat(), ...CATEGORIE_MIMO.Oggetti, ...CATEGORIE_MIMO.Animali, ...CATEGORIE_MIMO.Cibi])]
  .filter((p) => !p.includes(' ') && /^[a-zà-ù]+$/.test(p))

/** Catena di parole: a turno, con pochi secondi a testa; chi sbaglia o finisce il tempo esce */
export default function Catena() {
  const aggiunte = useAggiunte('catena')
  const [modo, setModo] = useState<Modo>(() => leggi('catena.modo', 'Parola legata' as Modo))
  const [secondi, setSecondi] = useState<number>(() => leggi('catena.secondi', 8))
  const [n, setN] = useState<number>(() => leggi('catena.n', 8))
  const [nomi, setNomi] = useState<string>(() => leggi('catena.nomi', ''))
  const [fase, setFase] = useState<'prepara' | 'gioco'>('prepara')
  const [giocatori, setGiocatori] = useState<{ nome: string; fuori: boolean }[]>([])
  const [tocca, setTocca] = useState(0)
  const [spunto, setSpunto] = useState('')
  const [dette, setDette] = useState(0)
  const [fine, setFine] = useState<number | null>(null)
  const [scaduto, setScaduto] = useState(false)
  const adesso = useTic(fine !== null)
  useSchermoAcceso(fase === 'gioco')
  useEffect(() => { scrivi('catena.modo', modo); scrivi('catena.secondi', secondi); scrivi('catena.n', n); scrivi('catena.nomi', nomi) }, [modo, secondi, n, nomi])

  const resto = fine ? Math.max(0, fine - adesso) : secondi * 1000
  const suonato = useRef(0)
  useEffect(() => { if (fine && resto <= 0 && suonato.current !== fine) { suonato.current = fine; suonaAllarme(); setFine(null); setScaduto(true) } }, [fine, resto])

  const vivi = giocatori.filter((g) => !g.fuori)
  const prossimo = (da: number, lista = giocatori) => { for (let k = 1; k <= lista.length; k++) { const j = (da + k) % lista.length; if (!lista[j].fuori) return j } return da }
  const categorie = [...CATEGORIE_CATENA, ...aggiunte.lista.map((a) => a.testo)]

  function inizia() {
    preparaAudio()
    const g = elencoNomi(nomi, n).map((nome) => ({ nome, fuori: false }))
    setGiocatori(g); setTocca(0); setDette(0); setScaduto(false)
    setSpunto(modo === 'Stessa categoria' ? aCaso(categorie) : aCaso(PAROLE))
    setFase('gioco'); setFine(null)
  }
  function detta() { setDette((d) => d + 1); setTocca(prossimo(tocca)); setScaduto(false); setFine(Date.now() + secondi * 1000); navigator.vibrate?.(20) }
  function elimina() {
    const l = giocatori.map((g, i) => (i === tocca ? { ...g, fuori: true } : g))
    setGiocatori(l); setTocca(prossimo(tocca, l)); setScaduto(false); setFine(null)
  }

  if (fase === 'gioco') {
    const vincitore = vivi.length === 1 && giocatori.length > 1 ? vivi[0].nome : null
    return (
      <>
        <h1>Catena di parole</h1>
        <section className="scheda criterio-segreto">
          <p className="sotto" style={{ marginTop: 0 }}>{modo === 'Stessa categoria' ? 'Categoria' : 'Si parte da'}</p>
          <p className="carta-parola">{spunto}</p>
          <p className="sotto" style={{ marginBottom: 0 }}>{MODI_CATENA[modo]}</p>
        </section>
        {vincitore ? (
          <section className="scheda criterio-segreto"><p className="sotto" style={{ marginTop: 0 }}>Vince</p><p className="carta-parola">{vincitore}</p><p style={{ marginBottom: 0 }}>{dette} parole in catena!</p></section>
        ) : (
          <section className="scheda criterio-segreto" aria-live="polite">
            <p className="sotto" style={{ marginTop: 0 }}>Tocca a</p>
            <p className="carta-parola">{giocatori[tocca]?.nome}</p>
            <div className="barra-tempo" aria-hidden><span style={{ width: `${(resto / (secondi * 1000)) * 100}%`, background: resto < 3000 ? 'var(--urgente)' : undefined }} /></div>
            {scaduto && <p style={{ color: 'var(--urgente)', fontWeight: 700 }}>Tempo scaduto!</p>}
            <div className="fila-pulsanti" style={{ justifyContent: 'center' }}>
              <button className="pulsante" onClick={fine ? detta : () => { setScaduto(false); setFine(Date.now() + secondi * 1000) }}>{fine ? <><Check size={18} aria-hidden /> Detta, avanti</> : <><Play size={18} aria-hidden /> {dette || scaduto ? 'Riparti' : 'Via!'}</>}</button>
              <button className="pulsante pericolo" onClick={elimina}><Skull size={18} aria-hidden /> Eliminato</button>
            </div>
          </section>
        )}
        <section className="scheda">
          <p className="sotto" style={{ marginTop: 0 }}>{dette} parole · {vivi.length} in gioco. Tocca un nome per farlo uscire o rientrare.</p>
          <div className="fila-pulsanti">
            {giocatori.map((g, i) => (
              <button key={i} type="button" className={`pulsante piccolo ${g.fuori ? 'leggero' : i === tocca ? '' : 'secondario'}`} style={{ textDecoration: g.fuori ? 'line-through' : undefined }}
                onClick={() => setGiocatori(giocatori.map((x, j) => (j === i ? { ...x, fuori: !x.fuori } : x)))}>{g.nome}</button>
            ))}
          </div>
        </section>
        <div className="fila-pulsanti">
          <button className="pulsante leggero" onClick={() => setSpunto(modo === 'Stessa categoria' ? aCaso(categorie) : aCaso(PAROLE))}><Undo2 size={18} aria-hidden /> Altro spunto</button>
          <button className="pulsante leggero" onClick={inizia}><RotateCcw size={18} aria-hidden /> Ricomincia</button>
          <button className="pulsante leggero" onClick={() => { setFase('prepara'); setFine(null) }}><Settings size={18} aria-hidden /> Impostazioni</button>
        </div>
      </>
    )
  }

  return (
    <>
      <h1>Catena di parole</h1>
      <section className="scheda">
        <h2>Che catena?</h2>
        <div className="schede-giorni a-capo" style={{ marginBottom: 8 }}>
          {MODI.map((m) => <button key={m} type="button" aria-pressed={modo === m} onClick={() => setModo(m)}>{m}</button>)}
        </div>
        <p style={{ margin: 0 }}>{MODI_CATENA[modo]}</p>
        <p className="sotto" style={{ marginBottom: 0 }}>Non si ripetono parole già dette. Chi resta muto, ripete o sbaglia esce; vince l'ultimo rimasto.</p>
      </section>
      <section className="scheda">
        <h2>Giocatori e tempo</h2>
        <Contatore etichetta="Quanti giocano" valore={n} min={2} max={40} onCambia={setN} />
        <NomiGiocatori nomi={nomi} onCambia={setNomi} />
        <p className="sotto" style={{ margin: '12px 0 6px' }}>Secondi a testa:</p>
        <div className="schede-giorni a-capo">
          {SECONDI.map((s) => <button key={s} type="button" aria-pressed={secondi === s} onClick={() => setSecondi(s)}>{s} s</button>)}
        </div>
      </section>
      <button className="pulsante pieno lancia" onClick={inizia}><Play size={22} aria-hidden /> Inizia</button>
      <p className="sotto" style={{ textAlign: 'center' }}>{PAROLE.length} parole di partenza e {categorie.length} categorie.</p>
      <AggiunteGioco titolo="Categorie aggiunte da voi" {...aggiunte} etichetta="Nuova categoria" esempio="Es. cose che si trovano in pullman" />
    </>
  )
}
