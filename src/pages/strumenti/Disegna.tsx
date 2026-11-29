import { useEffect, useState } from 'react'
import GaraACarte from '../../components/GaraACarte'
import AggiunteGioco from '../../components/AggiunteGioco'
import { Chips } from '../../components/Animazione'
import { DA_DISEGNARE } from '../../lib/mazzi'
import { mescola } from '../../lib/carte'
import { useAggiunte } from '../../lib/aggiunte'
import { leggi, scrivi } from '../../lib/strumenti'

const LIVELLI = Object.keys(DA_DISEGNARE)

/** Disegna e indovina: uno disegna, la sua squadra indovina, contro il tempo */
export default function Disegna() {
  const [scelte, setScelte] = useState<string[]>(() => leggi('disegno.livelli', ['Facile', 'Medio']))
  useEffect(() => scrivi('disegno.livelli', scelte), [scelte])
  const aggiunte = useAggiunte('disegno')
  const attive = scelte.length ? scelte : LIVELLI
  const paroleDi = (l: string) => [...DA_DISEGNARE[l], ...aggiunte.lista.filter((a) => a.categoria === l).map((a) => a.testo)]
  const totale = attive.reduce((n, l) => n + paroleDi(l).length, 0)

  return (
    <>
      <h1>Disegna e indovina</h1>
      <GaraACarte chiave="disegno" idMazzo={`${attive.join('|')}·${aggiunte.lista.length}`}
        mazzo={() => mescola(attive.flatMap((l) => paroleDi(l).map((parola) => ({ parola, livello: l }))))}
        nome={(c) => c.parola}
        carta={(c) => (<><p className="sotto" style={{ marginTop: 0 }}>{c.livello}</p><p className="carta-parola">{c.parola}</p></>)}
        impostazioni={(
          <>
            <section className="scheda">
              <h2>Come si gioca</h2>
              <ol style={{ paddingLeft: 20, margin: 0 }}>
                <li>Serve un foglio grande, una lavagna o un cartellone, e un pennarello.</li>
                <li>Uno della squadra guarda la parola e la disegna: niente lettere, numeri o gesti, e non si parla.</li>
                <li>La sua squadra prova a indovinare ad alta voce. Indovinata +1, poi la parola dopo.</li>
                <li>Allo scadere tocca all'altra squadra, con un altro disegnatore.</li>
              </ol>
              <p className="sotto" style={{ marginBottom: 0 }}>Variante «tutti insieme»: disegna uno solo e indovinano tutte le squadre; il punto va a chi grida per primo la parola giusta.</p>
            </section>
            <section className="scheda">
              <h2>Difficoltà</h2>
              <Chips opzioni={LIVELLI} scelte={scelte} onCambia={setScelte} />
              <p className="sotto" style={{ marginBottom: 0 }}>{totale} parole nel mazzo.</p>
            </section>
            <AggiunteGioco titolo="Parole aggiunte da voi" {...aggiunte} etichetta="Parola da disegnare" esempio="Es. la statua del cortile" categorie={LIVELLI} etichettaCategoria="Difficoltà" />
          </>
        )} />
    </>
  )
}
