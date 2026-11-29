import GaraACarte from '../../components/GaraACarte'
import { PAROLE_VIETATE, mescola, type CartaVietata } from '../../lib/carte'
import { useAggiunte } from '../../lib/aggiunte'
import AggiunteGioco from '../../components/AggiunteGioco'

/** Parole vietate: far indovinare una parola senza dire le cinque parole vietate */
export default function ParoleVietate() {
  const aggiunte = useAggiunte('vietate')
  const mazzo: CartaVietata[] = [...PAROLE_VIETATE, ...aggiunte.lista.map((a) => ({ parola: a.testo, vietate: a.vietate ?? [] }))]
  return (
    <>
      <h1>Parole vietate</h1>
      <GaraACarte
        chiave="vietate"
        idMazzo={`tutte·${aggiunte.lista.length}`}
        conVietata
        mazzo={() => mescola(mazzo)}
        nome={(c) => c.parola}
        carta={(c) => (
          <>
            <p className="carta-parola">{c.parola}</p>
            <p className="sotto" style={{ margin: '0 0 6px' }}>Non puoi dire:</p>
            <ul className="vietate">
              {c.vietate.map((v) => <li key={v}>{v}</li>)}
            </ul>
          </>
        )}
        impostazioni={(
          <>
          <section className="scheda">
            <h2>Come si gioca</h2>
            <ol style={{ paddingLeft: 20, margin: 0 }}>
              <li>Uno della squadra prende il telefono e fa indovinare la parola in alto ai compagni.</li>
              <li>Non può dire la parola, né le cinque parole vietate, né parti di esse (es. «gelat-» per «gelato»). Niente gesti, suoni o «fa rima con».</li>
              <li>Un avversario sta dietro di lui e controlla: se sente una parola vietata, si tocca «Detta vietata» (−1).</li>
              <li>Indovinata +1, «Passo» 0. Allo scadere tocca all'altra squadra, con un altro che spiega.</li>
            </ol>
            <p className="sotto" style={{ marginBottom: 0 }}>{mazzo.length} carte, mescolate a ogni partita.</p>
            </section>
            <AggiunteGioco titolo="Carte aggiunte da voi" {...aggiunte} etichetta="Parola da far indovinare" esempio="Es. ghiacciolo" vietate
              mostra={(a) => `${a.testo}: ${(a.vietate ?? []).join(', ')}`} />
          </>
        )}
      />
    </>
  )
}
