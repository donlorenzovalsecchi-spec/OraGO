import { useEffect, useState } from 'react'
import { Play, RotateCcw, Settings, UserSearch } from 'lucide-react'
import { Contatore, NomiGiocatori, PassaTelefono, Sbircia, elencoNomi } from '../../components/Animazione'
import { COPPIE_INFILTRATO, aCaso, mescola } from '../../lib/carte'
import { leggi, scrivi } from '../../lib/strumenti'
import { useAggiunte } from '../../lib/aggiunte'
import AggiunteGioco from '../../components/AggiunteGioco'

type Modo = 'simile' | 'nessuna'
type Fase = 'prepara' | 'parole' | 'gioco'
interface Partita { nomi: string[]; parola: string; simile: string; infiltrati: number[]; inizia: number }

/** Parola segreta con l'infiltrato: tutti hanno la stessa parola tranne uno (o più) */
export default function Infiltrato() {
  const [n, setN] = useState<number>(() => leggi('infiltrato.n', 8))
  const [nomi, setNomi] = useState<string>(() => leggi('infiltrato.nomi', ''))
  const [quanti, setQuanti] = useState<number>(() => leggi('infiltrato.quanti', 1))
  const [modo, setModo] = useState<Modo>(() => leggi('infiltrato.modo', 'simile' as Modo))
  const [usate, setUsate] = useState<string[]>(() => leggi('infiltrato.usate', [] as string[]))
  const [fase, setFase] = useState<Fase>(() => leggi('infiltrato.fase', 'prepara' as Fase))
  const [partita, setPartita] = useState<Partita | null>(() => leggi('infiltrato.partita', null as Partita | null))
  useEffect(() => {
    scrivi('infiltrato.n', n); scrivi('infiltrato.nomi', nomi); scrivi('infiltrato.quanti', quanti); scrivi('infiltrato.modo', modo)
    scrivi('infiltrato.usate', usate); scrivi('infiltrato.fase', fase); scrivi('infiltrato.partita', partita)
  }, [n, nomi, quanti, modo, usate, fase, partita])

  const aggiunte = useAggiunte('infiltrato')
  const coppie: [string, string][] = [...COPPIE_INFILTRATO, ...aggiunte.lista.map((a): [string, string] => [a.testo, a.simile ?? ''])]
  const maxInfiltrati = Math.max(1, Math.floor((n - 1) / 3))

  function nuova() {
    const libere = coppie.filter(([a]) => !usate.includes(a))
    const elenco = libere.length ? libere : coppie
    // A caso si scambiano le due parole, così il mazzo vale il doppio
    const coppia = aCaso(elenco)
    const [x, y] = mescola(coppia)
    setUsate(libere.length ? [...usate, coppia[0]] : [coppia[0]])
    const nomiPartita = elencoNomi(nomi, n)
    const infiltrati = mescola(nomiPartita.map((_, i) => i)).slice(0, Math.min(quanti, maxInfiltrati))
    // Chi inizia non è mai un infiltrato, così non parte svantaggiato
    const onesti = nomiPartita.map((_, i) => i).filter((i) => !infiltrati.includes(i))
    setPartita({ nomi: nomiPartita, parola: x, simile: y, infiltrati, inizia: aCaso(onesti) })
    setFase('parole')
  }

  if (fase === 'parole' && partita) {
    return (
      <>
        <h1>L'infiltrato</h1>
        <PassaTelefono nomi={partita.nomi} fine="Inizia il giro degli indizi" onFine={() => setFase('gioco')}
          segreto={(i) => {
            const inf = partita.infiltrati.includes(i)
            if (inf && modo === 'nessuna') return (
              <>
                <p className="carta-parola" style={{ color: 'var(--urgente)' }}>Sei l'infiltrato</p>
                <p>Non conosci la parola. Ascolta gli indizi degli altri e fingi di saperla!</p>
              </>
            )
            return (
              <>
                <p className="sotto" style={{ marginTop: 0 }}>La tua parola è</p>
                <p className="carta-parola">{inf ? partita.simile : partita.parola}</p>
                <p className="sotto">Non sai se sei l'infiltrato: ascolta bene gli altri.</p>
              </>
            )
          }} />
        <button className="pulsante leggero pieno" onClick={() => setFase('prepara')}>Annulla</button>
      </>
    )
  }

  if (fase === 'gioco' && partita) {
    return (
      <>
        <h1>L'infiltrato</h1>
        <section className="scheda criterio-segreto">
          <p className="sotto" style={{ marginTop: 0 }}>Inizia</p>
          <p className="carta-parola">{partita.nomi[partita.inizia]}</p>
          <p style={{ marginBottom: 0 }}>Poi si prosegue in senso orario.</p>
        </section>
        <section className="scheda">
          <h2>Il giro</h2>
          <ol style={{ paddingLeft: 20, margin: 0 }}>
            <li>Ognuno dice <strong>una sola parola</strong> legata alla sua parola segreta: né troppo chiara (l'infiltrato capirebbe), né troppo vaga (sembreresti tu l'infiltrato).</li>
            <li>Dopo uno o due giri si discute: chi vi sembra fuori posto?</li>
            <li>Al tre tutti indicano un sospettato. Il più votato si rivela.</li>
            <li>Se è l'infiltrato ed era {modo === 'nessuna' ? 'senza parola' : 'con la parola simile'}, ha un'ultima occasione: se indovina la parola degli altri, vince lui!</li>
            <li>Se il gruppo sbaglia, l'eliminato esce e si fa un altro giro. L'infiltrato vince se resta fino a quando siete in tre.</li>
          </ol>
        </section>
        <section className="scheda criterio-segreto">
          <h2 style={{ marginTop: 0 }}>Soluzione</h2>
          <Sbircia etichetta="Tieni premuto per vedere la soluzione">
            <span style={{ display: 'block' }}>Parola: {partita.parola}</span>
            {modo === 'simile' && <span style={{ display: 'block' }}>Infiltrato: {partita.simile}</span>}
            <span className="sotto" style={{ display: 'block', fontWeight: 400, marginTop: 8 }}>
              {partita.infiltrati.length === 1 ? 'Infiltrato' : 'Infiltrati'}: {partita.infiltrati.map((i) => partita.nomi[i]).join(', ')}
            </span>
          </Sbircia>
        </section>
        <button className="pulsante pieno lancia" onClick={nuova}><RotateCcw size={20} aria-hidden /> Nuova parola, stessi giocatori</button>
        <button className="pulsante leggero pieno" onClick={() => setFase('prepara')}><Settings size={18} aria-hidden /> Cambia impostazioni</button>
      </>
    )
  }

  return (
    <>
      <h1>L'infiltrato</h1>
      <details className="scheda">
        <summary><strong>Come si gioca</strong></summary>
        <p style={{ marginBottom: 0 }}>Il telefono passa di mano in mano: tutti ricevono la stessa parola segreta, tranne l'infiltrato, che ne riceve una simile (o nessuna). A turno ognuno dice un indizio di una parola, poi si vota chi è l'infiltrato. Funziona da 4 a 20 giocatori.</p>
      </details>
      <section className="scheda">
        <h2>Giocatori</h2>
        <Contatore etichetta="Quanti giocano" valore={n} min={4} max={20} onCambia={(v) => { setN(v); setQuanti(Math.min(quanti, Math.max(1, Math.floor((v - 1) / 3)))) }} />
        <Contatore etichetta="Infiltrati" valore={Math.min(quanti, maxInfiltrati)} min={1} max={maxInfiltrati} onCambia={setQuanti} aiuto="Uno ogni 6–8 giocatori." />
        <NomiGiocatori nomi={nomi} onCambia={setNomi} />
      </section>
      <section className="scheda">
        <h2>L'infiltrato riceve</h2>
        <div className="schede-giorni a-capo">
          <button type="button" aria-pressed={modo === 'simile'} onClick={() => setModo('simile')}>Una parola simile</button>
          <button type="button" aria-pressed={modo === 'nessuna'} onClick={() => setModo('nessuna')}>Nessuna parola</button>
        </div>
        <p className="sotto" style={{ marginBottom: 0 }}>
          {modo === 'simile' ? 'Più difficile per tutti: nemmeno l\'infiltrato sa di esserlo.' : 'Più facile per i piccoli: l\'infiltrato sa di esserlo e deve bluffare.'} {coppie.length * 2} parole possibili.
        </p>
      </section>
      <AggiunteGioco titolo="Coppie aggiunte da voi" {...aggiunte} etichetta="Parola del gruppo" esempio="Es. mare" simile
        mostra={(a) => `${a.testo} / ${a.simile}`} />
      <button className="pulsante pieno lancia" onClick={nuova}><Play size={22} aria-hidden /> Distribuisci le parole</button>
      {partita && <button className="pulsante leggero pieno" onClick={() => setFase('gioco')}><UserSearch size={18} aria-hidden /> Torna alla partita in corso</button>}
    </>
  )
}
