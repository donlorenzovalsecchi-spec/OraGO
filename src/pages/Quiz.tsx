import { useEffect, useMemo, useState } from 'react'
import { Eye, Shuffle } from 'lucide-react'
import { adattaEta, caricaArchivio, valori, type Voce } from '../lib/archivi'
import { casuale } from '../lib/strumenti'
import { messaggioErrore } from '../lib/errori'
import { Caricamento, Messaggio } from '../components/Comuni'
import FiltriArchivio from '../components/FiltriArchivio'

/** Quiz al volo: una domanda a caso per età e categoria, con la risposta nascosta */
export default function Quiz() {
  const [voci, setVoci] = useState<Voce[] | null>(null)
  const [errore, setErrore] = useState('')
  const [eta, setEta] = useState('')
  const [categoria, setCategoria] = useState('')
  const [corrente, setCorrente] = useState<Voce | null>(null)
  const [risposta, setRisposta] = useState(false)
  const [fatte, setFatte] = useState<Set<string>>(new Set())

  useEffect(() => { caricaArchivio('domande_quiz').then(setVoci).catch((e) => { setErrore(messaggioErrore(e)); setVoci([]) }) }, [])
  const categorie = useMemo(() => valori(voci ?? [], 'categoria'), [voci])
  const elenco = (voci ?? []).filter((d) => d.attivo && adattaEta(d, eta) && (!categoria || d.categoria === categoria))

  function prossima() {
    let restanti = elenco.filter((d) => !fatte.has(d.id))
    let viste = fatte
    if (!restanti.length) { restanti = elenco; viste = new Set() }
    if (!restanti.length) return
    const d = restanti[casuale(restanti.length) - 1]
    setCorrente(d)
    setRisposta(false)
    setFatte(new Set(viste).add(d.id))
  }

  return (
    <>
      <h1>Quiz al volo</h1>
      <FiltriArchivio eta={eta} onEta={(e) => { setEta(e); setCorrente(null) }} filtri={[
        { id: 'cat', etichetta: 'Categoria', valore: categoria, onCambia: (c) => { setCategoria(c); setCorrente(null) }, opzioni: categorie.map((c) => ({ valore: c, nome: c })) },
      ]} />
      <Messaggio tipo="errore">{errore}</Messaggio>
      {!voci ? <Caricamento /> : (
        <>
          {corrente && (
            <section className="scheda domanda-quiz" aria-live="polite">
              <span className="etichetta">{String(corrente.categoria)}</span>
              <p className="testo-domanda">{String(corrente.domanda)}</p>
              {risposta
                ? <p className="risposta-quiz">{String(corrente.risposta)}</p>
                : <button className="pulsante secondario" onClick={() => setRisposta(true)}><Eye size={20} aria-hidden /> Mostra la risposta</button>}
            </section>
          )}
          <button className="pulsante pieno" disabled={!elenco.length} onClick={prossima}><Shuffle size={20} aria-hidden /> {corrente ? 'Prossima domanda' : 'Pesca una domanda'}</button>
          <p className="sotto" style={{ textAlign: 'center' }}>
            {elenco.length} domande con questi filtri{fatte.size ? ` · ${Math.min(fatte.size, elenco.length)} già uscite` : ''}
          </p>
        </>
      )}
    </>
  )
}
