import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, Shuffle } from 'lucide-react'
import AggiunteGioco from '../../components/AggiunteGioco'
import { Chips } from '../../components/Animazione'
import { VERO_FALSO, type VeroFalso as Voce } from '../../lib/mazzi'
import { aCaso } from '../../lib/carte'
import { useAggiunte } from '../../lib/aggiunte'
import { leggi, scrivi } from '../../lib/strumenti'

const LIVELLI: Record<string, 1 | 2> = { 'Più facili': 1, 'Più difficili': 2 }
const NOMI = Object.keys(LIVELLI)

/** Vero o falso: l'animatore legge, i ragazzi corrono dalla parte giusta */
export default function VeroFalso() {
  const [scelte, setScelte] = useState<string[]>(() => leggi('verofalso.livelli', NOMI))
  const [usati, setUsati] = useState<string[]>(() => leggi('verofalso.usati', [] as string[]))
  const [voce, setVoce] = useState<Voce | null>(null)
  const [vedi, setVedi] = useState(false)
  const [fatte, setFatte] = useState(0)
  useEffect(() => { scrivi('verofalso.livelli', scelte); scrivi('verofalso.usati', usati) }, [scelte, usati])
  const aggiunte = useAggiunte('verofalso')

  const livelli = (scelte.length ? scelte : NOMI).map((n) => LIVELLI[n])
  const mazzo: Voce[] = [
    ...VERO_FALSO.filter((v) => livelli.includes(v.livello)),
    ...aggiunte.lista.map((a) => ({ vero: a.categoria === 'Vero', frase: a.testo, perche: a.simile ?? '', livello: 1 as const })),
  ]
  const nonUsati = mazzo.filter((v) => !usati.includes(v.frase))
  function pesca() {
    const elenco = nonUsati.length ? nonUsati : mazzo
    if (!elenco.length) return
    const v = aCaso(elenco)
    setUsati(nonUsati.length ? [...usati, v.frase] : [v.frase])
    setVoce(v); setVedi(false); setFatte((n) => n + 1)
  }

  return (
    <>
      <h1>Vero o falso</h1>
      {voce && (
        <section className="scheda criterio-segreto" aria-live="polite">
          <p className="sotto" style={{ marginTop: 0 }}>Affermazione n. {fatte}</p>
          <p className="criterio-testo">{voce.frase}</p>
          {vedi ? (
            <>
              <p className={`esito-vf ${voce.vero ? 'vero' : 'falso'}`}>{voce.vero ? 'VERO' : 'FALSO'}</p>
              {voce.perche && <p style={{ marginBottom: 0 }}>{voce.perche}</p>}
            </>
          ) : (
            <button type="button" className="pulsante leggero" onClick={() => setVedi(true)}><Eye size={18} aria-hidden /> Tutti al loro posto? Mostra la risposta</button>
          )}
        </section>
      )}
      <button className="pulsante pieno lancia" onClick={pesca} disabled={!mazzo.length}><Shuffle size={22} aria-hidden /> {voce ? 'Prossima affermazione' : 'Pesca un\'affermazione'}</button>

      <section className="scheda">
        <h2>Come si gioca</h2>
        <div className="riga" style={{ gap: 8, marginBottom: 8 }}>
          <span className="esito-vf vero piccolo"><ArrowLeft size={18} aria-hidden /> VERO</span>
          <span className="cresce" />
          <span className="esito-vf falso piccolo">FALSO <ArrowRight size={18} aria-hidden /></span>
        </div>
        <ol style={{ paddingLeft: 20, margin: 0 }}>
          <li>Tutti al centro del campo. Un lato è il «vero», l'altro il «falso» (segnateli con due coni o due cartelli).</li>
          <li>L'animatore legge l'affermazione e conta fino a cinque: ognuno corre dalla parte che crede giusta.</li>
          <li>Si mostra la risposta: chi ha sbagliato esce (o fa un punto per l'altra squadra). Vince l'ultimo rimasto.</li>
        </ol>
        <p className="sotto" style={{ marginBottom: 0 }}>Al chiuso: in piedi per «vero», seduti per «falso».</p>
      </section>

      <section className="scheda">
        <h2>Difficoltà</h2>
        <Chips opzioni={NOMI} scelte={scelte} onCambia={setScelte} />
        <p className="sotto" style={{ marginBottom: 0 }}>
          {mazzo.length} affermazioni, {nonUsati.length} non ancora usate su questo telefono.
          {usati.length > 0 && <> <button type="button" className="pulsante leggero piccolo" onClick={() => setUsati([])}>Rimetti tutte</button></>}
        </p>
      </section>

      <AggiunteGioco titolo="Affermazioni aggiunte da voi" {...aggiunte} etichetta="Affermazione" esempio="Es. Il campanile di Luino è più alto del municipio"
        categorie={['Vero', 'Falso']} etichettaCategoria="È vera o falsa?" simile simileFacoltativo etichettaSimile="Spiegazione" esempioSimile="Perché…"
        mostra={(a) => `${a.categoria?.toUpperCase()}: ${a.testo}`} />
    </>
  )
}
