import { useEffect, useState } from 'react'
import GaraACarte from '../../components/GaraACarte'
import AggiunteGioco from '../../components/AggiunteGioco'
import { Chips } from '../../components/Animazione'
import { CANZONI } from '../../lib/mazzi'
import { mescola } from '../../lib/carte'
import { useAggiunte } from '../../lib/aggiunte'
import { leggi, scrivi } from '../../lib/strumenti'

type Modo = 'mimata' | 'fischiettata' | 'canticchiata' | 'labbra'
const MODI: Record<Modo, { nome: string; regola: string }> = {
  mimata: { nome: 'Mimata', regola: 'Si mima il titolo o la storia della canzone, senza suoni né parole.' },
  fischiettata: { nome: 'Fischiettata', regola: 'Si fischietta la melodia: niente parole. Chi non sa fischiare può fare «mmm» a bocca chiusa.' },
  canticchiata: { nome: 'Con «la la la»', regola: 'Si canta la melodia sostituendo tutte le parole con «la la la» (o «na na na»).' },
  labbra: { nome: 'Solo labbra', regola: 'Si muovono le labbra come se si cantasse, ma senza voce: la squadra legge il labiale.' },
}
const CATEGORIE = Object.keys(CANZONI)

/** Indovina la canzone mimata, fischiettata o canticchiata, a squadre contro il tempo */
export default function Canzoni() {
  const [scelte, setScelte] = useState<string[]>(() => leggi('canzoni.categorie', CATEGORIE))
  const [modo, setModo] = useState<Modo>(() => leggi('canzoni.modo', 'fischiettata' as Modo))
  useEffect(() => { scrivi('canzoni.categorie', scelte); scrivi('canzoni.modo', modo) }, [scelte, modo])
  const aggiunte = useAggiunte('canzoni')
  const attive = scelte.length ? scelte : CATEGORIE
  const titoliDi = (c: string) => [...CANZONI[c], ...aggiunte.lista.filter((a) => a.categoria === c).map((a) => a.testo)]
  const totale = attive.reduce((n, c) => n + titoliDi(c).length, 0)

  return (
    <>
      <h1>Indovina la canzone</h1>
      <GaraACarte chiave="canzoni" idMazzo={`${attive.join('|')}·${aggiunte.lista.length}`}
        mazzo={() => mescola(attive.flatMap((c) => titoliDi(c).map((titolo) => ({ titolo, categoria: c }))))}
        nome={(c) => c.titolo}
        carta={(c) => (<><p className="sotto" style={{ marginTop: 0 }}>{c.categoria} · {MODI[modo].nome}</p><p className="carta-parola">{c.titolo}</p></>)}
        impostazioni={(
          <>
            <section className="scheda">
              <h2>Come si gioca</h2>
              <div className="schede-giorni a-capo" style={{ marginBottom: 8 }}>
                {(Object.keys(MODI) as Modo[]).map((m) => <button key={m} type="button" aria-pressed={modo === m} onClick={() => setModo(m)}>{MODI[m].nome}</button>)}
              </div>
              <p style={{ margin: 0 }}>{MODI[modo].regola}</p>
              <p className="sotto" style={{ marginBottom: 0 }}>Uno della squadra guarda il titolo e lo fa indovinare ai compagni. Basta il titolo (o il ritornello) per avere il punto.</p>
            </section>
            <section className="scheda">
              <h2>Canzoni</h2>
              <Chips opzioni={CATEGORIE} scelte={scelte} onCambia={setScelte} />
              <p className="sotto" style={{ marginBottom: 0 }}>{totale} canzoni nel mazzo.</p>
            </section>
            <AggiunteGioco titolo="Canzoni aggiunte da voi" {...aggiunte} etichetta="Titolo della canzone" esempio="Es. l'inno del grest di quest'anno" categorie={CATEGORIE} />
          </>
        )} />
    </>
  )
}
