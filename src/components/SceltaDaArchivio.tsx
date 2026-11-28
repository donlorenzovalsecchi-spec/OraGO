import { useEffect, useState } from 'react'
import { adattaEta, caricaArchivio, cerca, testoEta, type Voce } from '../lib/archivi'
import { messaggioErrore } from '../lib/errori'
import { Caricamento, Dialogo, Messaggio } from './Comuni'
import FiltriArchivio from './FiltriArchivio'
import { DettaglioGioco } from '../pages/ArchivioGiochi'

/** Dialogo per scegliere un gioco dall'archivio dentro la proposta */
export default function SceltaDaArchivio({ onScegli, onChiudi }: { onScegli: (v: Voce) => void; onChiudi: () => void }) {
  const [voci, setVoci] = useState<Voce[] | null>(null)
  const [errore, setErrore] = useState('')
  const [q, setQ] = useState('')
  const [eta, setEta] = useState('')
  const [aperto, setAperto] = useState<string | null>(null)
  useEffect(() => { caricaArchivio('archivio_giochi').then(setVoci).catch((e) => { setErrore(messaggioErrore(e)); setVoci([]) }) }, [])
  const elenco = (voci ?? []).filter((g) => g.attivo && adattaEta(g, eta) && cerca(g, ['nome', 'tipologia', 'regole'], q))

  return (
    <Dialogo titolo="Prendi dall'archivio" onChiudi={onChiudi}>
      <FiltriArchivio q={q} onQ={setQ} eta={eta} onEta={setEta} filtri={[]} />
      <Messaggio tipo="errore">{errore}</Messaggio>
      {!voci ? <Caricamento /> : (
        <ul className="lista" style={{ maxHeight: '50dvh', overflow: 'auto' }}>
          {elenco.map((g) => (
            <li key={g.id} style={{ borderBottom: '1px solid var(--bordo)', padding: '8px 0' }}>
              <button type="button" className="riga voce-scelta" aria-expanded={aperto === g.id} onClick={() => setAperto(aperto === g.id ? null : g.id)}>
                <strong>{String(g.nome)}</strong> <span className="sotto">{String(g.tipologia)} · {testoEta(g)}</span>
              </button>
              {aperto === g.id && (
                <>
                  <DettaglioGioco g={g} />
                  <button type="button" className="pulsante piccolo" onClick={() => onScegli(g)}>Usa questo gioco</button>
                </>
              )}
            </li>
          ))}
          {elenco.length === 0 && <li className="vuoto">Nessun gioco trovato.</li>}
        </ul>
      )}
      <button type="button" className="pulsante leggero pieno" style={{ marginTop: 10 }} onClick={onChiudi}>Chiudi</button>
    </Dialogo>
  )
}
