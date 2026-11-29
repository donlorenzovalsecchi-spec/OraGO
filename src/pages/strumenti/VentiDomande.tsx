import { useEffect, useState } from 'react'
import { Check, HelpCircle, PartyPopper, RotateCcw, Shuffle, Undo2, X } from 'lucide-react'
import { Chips, Sbircia } from '../../components/Animazione'
import { CATEGORIE_VENTI, aCaso } from '../../lib/carte'
import { leggi, scrivi } from '../../lib/strumenti'
import { useAggiunte } from '../../lib/aggiunte'
import AggiunteGioco from '../../components/AggiunteGioco'

type Risposta = 'si' | 'no' | 'forse'
type Fase = 'prepara' | 'gioco' | 'fine'
interface Partita { cosa: string | null; categoria: string | null; risposte: Risposta[]; indovinato: boolean }

const CATEGORIE = Object.keys(CATEGORIE_VENTI)
const MAX = 20
const DOMANDE_UTILI = [
  'È un essere vivente?', 'È un animale?', 'È una persona?', 'Si può mangiare?', 'È più grande di una scatola da scarpe?',
  'Si trova in casa?', 'Si trova all\'aperto?', 'Lo usi ogni giorno?', 'È fatto di metallo?', 'È fatto di legno?',
  'Ha le ruote?', 'Fa rumore?', 'Si accende con la corrente?', 'Vive in acqua?', 'Ha le zampe?', 'Vola?',
  'È dolce?', 'Si mangia caldo?', 'Si trova in Italia?', 'Ci sei mai stato?', 'È reale o inventato?', 'È famoso?',
  'Lo trovi in oratorio?', 'Sta in una tasca?', 'Costa tanto?', 'È colorato?', 'Ha più di quattro gambe?', 'Si usa d\'estate?',
]

/** Venti domande: indovinare una cosa con al massimo 20 domande a cui si risponde sì o no */
export default function VentiDomande() {
  const [scelte, setScelte] = useState<string[]>(() => leggi('venti.categorie', CATEGORIE))
  const [fase, setFase] = useState<Fase>(() => leggi('venti.fase', 'prepara' as Fase))
  const [partita, setPartita] = useState<Partita | null>(() => leggi('venti.partita', null as Partita | null))
  useEffect(() => { scrivi('venti.categorie', scelte); scrivi('venti.fase', fase); scrivi('venti.partita', partita) }, [scelte, fase, partita])

  const aggiunte = useAggiunte('venti')
  const coseDi = (c: string) => [...(CATEGORIE_VENTI[c] ?? []), ...aggiunte.lista.filter((a) => a.categoria === c).map((a) => a.testo)]
  const attive = scelte.length ? scelte : CATEGORIE
  function inizia(pesca: boolean) {
    if (pesca) {
      const categoria = aCaso(attive)
      setPartita({ cosa: aCaso(coseDi(categoria)), categoria, risposte: [], indovinato: false })
    } else setPartita({ cosa: null, categoria: null, risposte: [], indovinato: false })
    setFase('gioco')
  }
  const rispondi = (r: Risposta) => partita && partita.risposte.length < MAX && (setPartita({ ...partita, risposte: [...partita.risposte, r] }), navigator.vibrate?.(20))
  const finisci = (indovinato: boolean) => { if (partita) setPartita({ ...partita, indovinato }); setFase('fine') }

  if (fase === 'gioco' && partita) {
    const fatte = partita.risposte.length
    const conta = (r: Risposta) => partita.risposte.filter((x) => x === r).length
    return (
      <>
        <h1>Venti domande</h1>
        {partita.cosa && (
          <section className="scheda criterio-segreto">
            <p className="sotto" style={{ marginTop: 0 }}>Categoria: {partita.categoria}</p>
            <Sbircia>{partita.cosa}</Sbircia>
          </section>
        )}
        <section className="scheda criterio-segreto" aria-live="polite">
          <p className="sotto" style={{ marginTop: 0 }}>Domande fatte</p>
          <p className="carta-parola" style={{ color: fatte >= 17 ? 'var(--urgente)' : undefined }}>{fatte} / {MAX}</p>
          <div className="barra-domande" aria-hidden>
            {Array.from({ length: MAX }, (_, i) => <span key={i} className={partita.risposte[i] ?? ''} />)}
          </div>
          <p className="sotto" style={{ marginBottom: 0 }}>{conta('si')} sì · {conta('no')} no · {conta('forse')} non so</p>
        </section>
        <div className="fila-pulsanti" style={{ marginBottom: 12 }}>
          <button className="pulsante cresce" disabled={fatte >= MAX} onClick={() => rispondi('si')}><Check size={20} aria-hidden /> Sì</button>
          <button className="pulsante pericolo cresce" disabled={fatte >= MAX} onClick={() => rispondi('no')}><X size={20} aria-hidden /> No</button>
          <button className="pulsante leggero cresce" disabled={fatte >= MAX} onClick={() => rispondi('forse')}><HelpCircle size={20} aria-hidden /> Non so</button>
        </div>
        {fatte > 0 && <button className="pulsante leggero piccolo" style={{ marginBottom: 16 }} onClick={() => setPartita({ ...partita, risposte: partita.risposte.slice(0, -1) })}><Undo2 size={16} aria-hidden /> Annulla l'ultima</button>}
        {fatte >= MAX && <p style={{ textAlign: 'center' }}><strong>Domande finite: ultimo tentativo!</strong></p>}
        <button className="pulsante pieno lancia" onClick={() => finisci(true)}><PartyPopper size={22} aria-hidden /> Indovinato!</button>
        <button className="pulsante leggero pieno" onClick={() => finisci(false)}>Ci arrendiamo: svela</button>
      </>
    )
  }

  if (fase === 'fine' && partita) {
    const fatte = partita.risposte.length
    return (
      <>
        <h1>Venti domande</h1>
        <section className="scheda criterio-segreto" aria-live="polite">
          <h2 style={{ marginTop: 0 }}>{partita.indovinato ? `Indovinato in ${fatte} ${fatte === 1 ? 'domanda' : 'domande'}!` : 'Era…'}</h2>
          {partita.cosa ? <p className="carta-parola">{partita.cosa}</p> : <p>Chi ha pensato la cosa la dice a tutti.</p>}
        </section>
        <button className="pulsante pieno lancia" onClick={() => inizia(partita.cosa !== null)}><Shuffle size={22} aria-hidden /> Un'altra</button>
        <button className="pulsante leggero pieno" onClick={() => { setPartita(null); setFase('prepara') }}><RotateCcw size={18} aria-hidden /> Torna alle impostazioni</button>
      </>
    )
  }

  return (
    <>
      <h1>Venti domande</h1>
      <details className="scheda">
        <summary><strong>Come si gioca</strong></summary>
        <ol style={{ paddingLeft: 20, marginBottom: 0 }}>
          <li>Uno conosce la cosa segreta: la pesca il telefono (lui solo la guarda) oppure la pensa lui.</li>
          <li>Gli altri, a turno, fanno domande a cui si risponde solo «sì», «no» o «non so».</li>
          <li>Ogni risposta si segna nel contatore. Si può tentare di indovinare in qualsiasi momento.</li>
          <li>Se dopo 20 domande nessuno indovina, vince chi conosceva la cosa. A squadre: vince chi indovina con meno domande.</li>
        </ol>
      </details>
      <section className="scheda">
        <h2>Categorie da pescare</h2>
        <Chips opzioni={CATEGORIE} scelte={scelte} onCambia={setScelte} />
        <p className="sotto" style={{ marginBottom: 0 }}>{attive.reduce((n, c) => n + coseDi(c).length, 0)} cose da indovinare.</p>
      </section>
      <button className="pulsante pieno lancia" onClick={() => inizia(true)}><Shuffle size={22} aria-hidden /> Pesca una cosa segreta</button>
      <button className="pulsante leggero pieno" onClick={() => inizia(false)}>La pensiamo noi: solo il contatore</button>
      <div style={{ marginTop: 16 }} />
      <AggiunteGioco titolo="Cose aggiunte da voi" {...aggiunte} etichetta="Cosa da indovinare" esempio="Es. la campana dell'oratorio" categorie={CATEGORIE} />
      <details className="scheda">
        <summary><strong>Domande che aiutano</strong></summary>
        <p className="sotto">Per i più piccoli che non sanno da dove partire:</p>
        <ul style={{ paddingLeft: 20, marginBottom: 0 }}>{DOMANDE_UTILI.map((d) => <li key={d}>{d}</li>)}</ul>
      </details>
    </>
  )
}
