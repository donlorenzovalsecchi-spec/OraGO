import ChecklistMateriale from '../components/ChecklistMateriale'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Send } from 'lucide-react'
import { adattaEta, ARCHIVI, caricaArchivio, cerca, testoEta, valori, type Voce } from '../lib/archivi'
import { messaggioErrore } from '../lib/errori'
import { Caricamento, Messaggio } from '../components/Comuni'
import FiltriArchivio from '../components/FiltriArchivio'

const LUOGHI = ARCHIVI.archivio_giochi.campi.find((c) => c.chiave === 'luogo')!.opzioni!

/** Scheda di un gioco dell'archivio (usata anche nella scelta dentro la proposta) */
export function DettaglioGioco({ g }: { g: Voce }) {
  return (
    <div className="gioco-corpo">
      <p className="sotto" style={{ marginTop: 0 }}>
        {[g.tipologia, testoEta(g), g.giocatori, g.durata_min ? `${g.durata_min} min` : null, LUOGHI.find((l) => l.valore === g.luogo)?.nome].filter(Boolean).join(' · ')}
      </p>
      <p className="a-capo">{String(g.regole)}</p>
      {g.vittoria && <p className="a-capo"><strong>Come si vince.</strong> {String(g.vittoria)}</p>}
      <ChecklistMateriale id={`archivio-${g.id}`} testo={g.materiale as string | null} />
      {g.fonte && g.fonte !== 'OraGO' && <p className="sotto">Fonte: {String(g.fonte)}</p>}
    </div>
  )
}

/** Archivio dei giochi: ricerca per nome, età e tipologia; da qui si può partire per una proposta */
export default function ArchivioGiochi() {
  const [voci, setVoci] = useState<Voce[] | null>(null)
  const [errore, setErrore] = useState('')
  const [q, setQ] = useState('')
  const [eta, setEta] = useState('')
  const [tipo, setTipo] = useState('')
  const [luogo, setLuogo] = useState('')

  useEffect(() => { caricaArchivio('archivio_giochi').then(setVoci).catch((e) => { setErrore(messaggioErrore(e)); setVoci([]) }) }, [])
  const tipologie = useMemo(() => valori(voci ?? [], 'tipologia'), [voci])
  const elenco = (voci ?? []).filter((g) => g.attivo && adattaEta(g, eta) && (!tipo || g.tipologia === tipo) &&
    (!luogo || g.luogo === luogo || g.luogo === 'entrambi') && cerca(g, ['nome', 'tipologia', 'regole', 'materiale'], q))

  return (
    <>
      <h1>Archivio giochi</h1>
      <p className="sotto">Idee pronte da usare o da adattare. Quando ne trovi una, puoi proporla in uno slot dei giochi.</p>
      <FiltriArchivio q={q} onQ={setQ} eta={eta} onEta={setEta} filtri={[
        { id: 'tipo', etichetta: 'Tipologia', valore: tipo, onCambia: setTipo, opzioni: tipologie.map((t) => ({ valore: t, nome: t })) },
        { id: 'luogo', etichetta: 'Dove', valore: luogo, onCambia: setLuogo, opzioni: LUOGHI.filter((l) => l.valore !== 'entrambi') },
      ]} />
      <Messaggio tipo="errore">{errore}</Messaggio>
      {!voci ? <Caricamento /> : (
        <>
          <p className="sotto">{elenco.length === 1 ? '1 gioco' : `${elenco.length} giochi`}</p>
          <ul className="lista">
            {elenco.map((g) => (
              <li key={g.id} className="scheda" style={{ padding: 0 }}>
                <details className="voce-archivio">
                  <summary><strong>{String(g.nome)}</strong> <span className="sotto">· {String(g.tipologia)} · {testoEta(g)}</span></summary>
                  <DettaglioGioco g={g} />
                  <Link to={`/info/giochi?archivio=${g.id}`} className="pulsante secondario piccolo" style={{ margin: '0 0 12px 4px' }}>
                    <Send size={16} aria-hidden /> Usa in una proposta
                  </Link>
                </details>
              </li>
            ))}
            {elenco.length === 0 && <li className="vuoto">Nessun gioco con questi filtri.</li>}
          </ul>
        </>
      )}
      <a className="pulsante leggero pieno" href="https://www.qumran2.net/" target="_blank" rel="noopener noreferrer" style={{ marginTop: 12 }}>
        <ExternalLink size={18} aria-hidden /> Altre idee su Qumran2.net
      </a>
      <p className="sotto">Su Qumran trovi molti giochi scritti da altri educatori: puoi leggerli lì e, se ne scegli uno, riportarlo nella tua proposta citando la fonte.</p>
    </>
  )
}
