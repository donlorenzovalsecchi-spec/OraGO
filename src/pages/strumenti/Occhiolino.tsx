import { useEffect, useRef, useState } from 'react'
import { Play, RotateCcw, Settings, Square } from 'lucide-react'
import { Contatore, NomiGiocatori, PassaTelefono, Sbircia, elencoNomi } from '../../components/Animazione'
import { mescola } from '../../lib/carte'
import { formatoTempo, leggi, preparaAudio, scrivi, suonaAllarme, useSchermoAcceso, useTic } from '../../lib/strumenti'

type Ruolo = 'assassino' | 'detective' | 'cittadino'
type Fase = 'prepara' | 'ruoli' | 'gioco'
const RUOLI: Record<Ruolo, { nome: string; testo: string; colore: string }> = {
  assassino: { nome: 'Assassino', testo: 'Elimina gli altri strizzando l\'occhio senza farti scoprire. Se il detective ti indica, hai perso.', colore: 'var(--urgente)' },
  detective: { nome: 'Detective', testo: 'Dillo subito a tutti: sei il detective. Osserva bene e indica l\'assassino. Hai tre tentativi.', colore: 'var(--accento-testo)' },
  cittadino: { nome: 'Cittadino', testo: 'Se l\'assassino ti fa l\'occhiolino, conta in silenzio fino a cinque e poi «muori» in modo teatrale. Non dire chi è stato!', colore: 'var(--inchiostro)' },
}

/** Assassino con l'occhiolino: ruoli segreti passando il telefono */
export default function Occhiolino() {
  const [n, setN] = useState<number>(() => leggi('occhiolino.n', 12))
  const [nomi, setNomi] = useState<string>(() => leggi('occhiolino.nomi', ''))
  const [assassini, setAssassini] = useState<number>(() => leggi('occhiolino.assassini', 1))
  const [detective, setDetective] = useState<boolean>(() => leggi('occhiolino.detective', true))
  const [fase, setFase] = useState<Fase>(() => leggi('occhiolino.fase', 'prepara' as Fase))
  const [ruoli, setRuoli] = useState<Ruolo[]>(() => leggi('occhiolino.ruoli', [] as Ruolo[]))
  const [elenco, setElenco] = useState<string[]>(() => leggi('occhiolino.elenco', [] as string[]))
  const [fine, setFine] = useState<number | null>(null)
  const adesso = useTic(fine !== null)
  useSchermoAcceso(fase === 'gioco')
  useEffect(() => {
    scrivi('occhiolino.n', n); scrivi('occhiolino.nomi', nomi); scrivi('occhiolino.assassini', assassini); scrivi('occhiolino.detective', detective)
    scrivi('occhiolino.fase', fase); scrivi('occhiolino.ruoli', ruoli); scrivi('occhiolino.elenco', elenco)
  }, [n, nomi, assassini, detective, fase, ruoli, elenco])
  const resto = fine ? Math.max(0, fine - adesso) : 300000
  const suonato = useRef(0)
  useEffect(() => { if (fine && resto <= 0 && suonato.current !== fine) { suonato.current = fine; suonaAllarme(); setFine(null) } }, [fine, resto])

  const maxAssassini = Math.max(1, Math.floor(n / 6))
  function distribuisci() {
    const r: Ruolo[] = [...Array(Math.min(assassini, maxAssassini)).fill('assassino'), ...(detective ? ['detective' as Ruolo] : [])]
    setRuoli(mescola([...r, ...Array(n - r.length).fill('cittadino')]))
    setElenco(elencoNomi(nomi, n)); setFine(null); setFase('ruoli')
  }

  if (fase === 'ruoli') return (
    <>
      <h1>Assassino con l'occhiolino</h1>
      <PassaTelefono nomi={elenco} onFine={() => setFase('gioco')} fine="Inizia la partita" segreto={(i) => (
        <>
          <p className="sotto" style={{ marginTop: 0 }}>{elenco[i]}, sei</p>
          <p className="carta-parola" style={{ color: RUOLI[ruoli[i]].colore }}>{RUOLI[ruoli[i]].nome}</p>
          <p>{RUOLI[ruoli[i]].testo}</p>
        </>
      )} />
      <button className="pulsante leggero pieno" onClick={() => setFase('prepara')}>Annulla</button>
    </>
  )

  if (fase === 'gioco') return (
    <>
      <h1>Assassino con l'occhiolino</h1>
      <section className="scheda">
        <h2>Si gioca</h2>
        <ol style={{ paddingLeft: 20, margin: 0 }}>
          {detective && <li>Il detective si presenta e va al centro (o resta nel cerchio).</li>}
          <li>Tutti si guardano negli occhi, si muovono per la stanza o restano in cerchio.</li>
          <li>L'assassino elimina strizzando l'occhio. Chi lo riceve conta fino a cinque e «muore» con una scena teatrale.</li>
          <li>{detective ? 'Il detective vince se indica l\'assassino entro tre tentativi; l\'assassino vince se resta lui con il detective.' : 'Chiunque sospetti può dire «Accuso!»: se indovina vince, se sbaglia è eliminato.'}</li>
        </ol>
      </section>
      <section className="scheda">
        <div className="riga" style={{ justifyContent: 'space-between' }}>
          <span>Tempo della partita</span><strong className="numero-grande">{formatoTempo(resto, false)}</strong>
        </div>
        <div className="fila-pulsanti" style={{ marginTop: 8 }}>
          {fine ? <button className="pulsante leggero" onClick={() => setFine(null)}><Square size={18} aria-hidden /> Ferma</button>
            : <button className="pulsante" onClick={() => { preparaAudio(); setFine(Date.now() + 300000) }}><Play size={18} aria-hidden /> 5 minuti</button>}
        </div>
      </section>
      <section className="scheda criterio-segreto">
        <h2 style={{ marginTop: 0 }}>Soluzione</h2>
        <Sbircia etichetta="Tieni premuto per vedere chi era">
          {elenco.filter((_, i) => ruoli[i] === 'assassino').join(', ')}
        </Sbircia>
      </section>
      <button className="pulsante pieno lancia" onClick={distribuisci}><RotateCcw size={20} aria-hidden /> Nuova partita, nuovi ruoli</button>
      <button className="pulsante leggero pieno" onClick={() => setFase('prepara')}><Settings size={18} aria-hidden /> Cambia impostazioni</button>
    </>
  )

  return (
    <>
      <h1>Assassino con l'occhiolino</h1>
      <details className="scheda">
        <summary><strong>Come si gioca</strong></summary>
        <p style={{ marginBottom: 0 }}>Il telefono passa di mano in mano e ognuno scopre in segreto il suo ruolo. L'assassino elimina gli altri con un occhiolino; il detective (facoltativo) deve smascherarlo. Si gioca in cerchio o camminando per la stanza, da 6 a 40 giocatori.</p>
      </details>
      <section className="scheda">
        <h2>Giocatori</h2>
        <Contatore etichetta="Quanti giocano" valore={n} min={5} max={40} onCambia={setN} />
        <Contatore etichetta="Assassini" valore={Math.min(assassini, maxAssassini)} min={1} max={maxAssassini} onCambia={setAssassini} aiuto="Uno ogni 6–10 giocatori." />
        <label className="riga" style={{ gap: 10, marginBottom: 12, cursor: 'pointer' }}>
          <input type="checkbox" checked={detective} onChange={(e) => setDetective(e.target.checked)} style={{ width: 22, height: 22 }} />
          <span>Con il detective</span>
        </label>
        <NomiGiocatori nomi={nomi} onCambia={setNomi} />
      </section>
      <button className="pulsante pieno lancia" onClick={distribuisci}><Play size={22} aria-hidden /> Distribuisci i ruoli</button>
      {ruoli.length > 0 && <button className="pulsante leggero pieno" onClick={() => setFase('gioco')}>Torna alla partita in corso</button>}
    </>
  )
}
