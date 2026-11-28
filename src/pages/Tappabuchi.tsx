import ChecklistMateriale from '../components/ChecklistMateriale'
import { useEffect, useMemo, useState } from 'react'
import { Shuffle, Timer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { adattaEta, ARCHIVI, caricaArchivio, testoEta, valori, type Voce } from '../lib/archivi'
import { casuale } from '../lib/strumenti'
import { messaggioErrore } from '../lib/errori'
import { Caricamento, Messaggio } from '../components/Comuni'
import FiltriArchivio from '../components/FiltriArchivio'

const PER = ARCHIVI.prove_rapide.campi.find((c) => c.chiave === 'per')!.opzioni!

function Prova({ p }: { p: Voce }) {
  return (
    <>
      <p className="sotto" style={{ marginTop: 0 }}>{[p.tipo, PER.find((x) => x.valore === p.per)?.nome, `${p.durata_min} min`, testoEta(p)].join(' · ')}</p>
      <p className="a-capo">{String(p.descrizione)}</p>
      <ChecklistMateriale id={`prova-${p.id}`} testo={p.materiale as string | null} />
    </>
  )
}

/** Prove brevi (max 5 minuti) per riempire un buco: a caso o dall'elenco */
export default function Tappabuchi() {
  const [voci, setVoci] = useState<Voce[] | null>(null)
  const [errore, setErrore] = useState('')
  const [eta, setEta] = useState('')
  const [tipo, setTipo] = useState('')
  const [per, setPer] = useState('')
  const [pescata, setPescata] = useState<Voce | null>(null)

  useEffect(() => { caricaArchivio('prove_rapide').then(setVoci).catch((e) => { setErrore(messaggioErrore(e)); setVoci([]) }) }, [])
  const tipi = useMemo(() => valori(voci ?? [], 'tipo'), [voci])
  const elenco = (voci ?? []).filter((p) => p.attivo && adattaEta(p, eta) && (!tipo || p.tipo === tipo) && (!per || p.per === per || p.per === 'entrambi'))

  function pesca() {
    const altre = elenco.filter((p) => p.id !== pescata?.id)
    const da = altre.length ? altre : elenco
    if (da.length) setPescata(da[casuale(da.length) - 1])
  }

  return (
    <>
      <h1>Prove tappabuchi</h1>
      <p className="sotto">Sfide da massimo 5 minuti, per singoli o gruppetti, quando c'è un momento vuoto.</p>
      <FiltriArchivio eta={eta} onEta={setEta} filtri={[
        { id: 'tipo', etichetta: 'Tipo', valore: tipo, onCambia: setTipo, opzioni: tipi.map((t) => ({ valore: t, nome: t })) },
        { id: 'per', etichetta: 'Per', valore: per, onCambia: setPer, opzioni: PER.filter((x) => x.valore !== 'entrambi') },
      ]} />
      <Messaggio tipo="errore">{errore}</Messaggio>
      {!voci ? <Caricamento /> : (
        <>
          <button className="pulsante pieno" disabled={!elenco.length} onClick={pesca}><Shuffle size={20} aria-hidden /> Pesca una prova</button>
          {pescata && (
            <section className="scheda evidenza" aria-live="polite" style={{ marginTop: 12 }}>
              <h2 style={{ marginTop: 0 }}>{String(pescata.titolo)}</h2>
              <Prova p={pescata} />
              <Link to="/info/timer" className="pulsante leggero piccolo"><Timer size={16} aria-hidden /> Apri il timer</Link>
            </section>
          )}
          <h2>Tutte le prove ({elenco.length})</h2>
          <ul className="lista">
            {elenco.map((p) => (
              <li key={p.id} className="scheda" style={{ padding: 0 }}>
                <details className="voce-archivio">
                  <summary><strong>{String(p.titolo)}</strong> <span className="sotto">· {String(p.tipo)} · {String(p.durata_min)} min</span></summary>
                  <div className="gioco-corpo"><Prova p={p} /></div>
                </details>
              </li>
            ))}
            {elenco.length === 0 && <li className="vuoto">Nessuna prova con questi filtri.</li>}
          </ul>
        </>
      )}
    </>
  )
}
