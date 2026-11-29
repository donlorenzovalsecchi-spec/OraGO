import { useEffect, useState } from 'react'
import GaraACarte from '../../components/GaraACarte'
import { Chips } from '../../components/Animazione'
import { CATEGORIE_MIMO, mescola } from '../../lib/carte'
import { leggi, scrivi } from '../../lib/strumenti'
import { useAggiunte } from '../../lib/aggiunte'
import AggiunteGioco from '../../components/AggiunteGioco'

type Modo = 'mimo' | 'fronte' | 'disegno' | 'parla'
const MODI: Record<Modo, { nome: string; regola: string }> = {
  mimo: { nome: 'Mimo', regola: 'Uno della squadra guarda la carta e la mima senza parlare né fare suoni: la sua squadra deve indovinare.' },
  fronte: { nome: 'Telefono in fronte', regola: 'Chi indovina tiene il telefono sulla fronte, girato verso la squadra, senza guardarlo: i compagni lo aiutano con gesti e spiegazioni (senza dire la parola).' },
  disegno: { nome: 'Disegno', regola: 'Uno guarda la carta e la disegna su un foglio o una lavagna, senza lettere né numeri: la squadra indovina.' },
  parla: { nome: 'Spiega a parole', regola: 'Uno spiega la parola con le parole che vuole, ma senza dirla né usare parti di essa.' },
}
const CATEGORIE = Object.keys(CATEGORIE_MIMO)

/** Mimo, telefono in fronte, disegno e spiegazione: mazzi di carte a tempo, a squadre */
export default function Mimo() {
  const [scelte, setScelte] = useState<string[]>(() => leggi('mimo.categorie', CATEGORIE))
  const [modo, setModo] = useState<Modo>(() => leggi('mimo.modo', 'mimo' as Modo))
  useEffect(() => { scrivi('mimo.categorie', scelte); scrivi('mimo.modo', modo) }, [scelte, modo])

  const aggiunte = useAggiunte('mimo')
  const carteDi = (c: string) => [...(CATEGORIE_MIMO[c] ?? []), ...aggiunte.lista.filter((a) => a.categoria === c).map((a) => a.testo)]
  const attive = scelte.length ? scelte : CATEGORIE
  const totale = attive.reduce((n, c) => n + carteDi(c).length, 0)
  const mazzo = () => mescola(attive.flatMap((c) => carteDi(c).map((parola) => ({ parola, categoria: c }))))

  return (
    <>
      <h1>Mimo e telefono in fronte</h1>
      <GaraACarte
        chiave={`mimo`}
        idMazzo={`${attive.join('|')}·${aggiunte.lista.length}`}
        mazzo={mazzo}
        grande={modo === 'fronte'}
        nome={(c) => c.parola}
        carta={(c) => (
          <>
            <p className="sotto" style={{ marginTop: 0 }}>{c.categoria}</p>
            <p className="carta-parola">{c.parola}</p>
          </>
        )}
        impostazioni={(
          <>
            <section className="scheda">
              <h2>Come si gioca</h2>
              <div className="schede-giorni a-capo" style={{ marginBottom: 8 }}>
                {(Object.keys(MODI) as Modo[]).map((m) => <button key={m} type="button" aria-pressed={modo === m} onClick={() => setModo(m)}>{MODI[m].nome}</button>)}
              </div>
              <p style={{ margin: 0 }}>{MODI[modo].regola}</p>
              <p className="sotto" style={{ marginBottom: 0 }}>A ogni turno cambia chi mima. Indovinata vale 1 punto, «passo» non toglie punti. Vince chi ha più punti dopo i giri stabiliti.</p>
            </section>
            <section className="scheda">
              <h2>Categorie</h2>
              <Chips opzioni={CATEGORIE} scelte={scelte} onCambia={setScelte} />
              <p className="sotto" style={{ marginBottom: 0 }}>{totale} carte nel mazzo.</p>
            </section>
            <AggiunteGioco titolo="Carte aggiunte da voi" {...aggiunte} etichetta="Nuova carta" esempio="Es. il bidello che pulisce la palestra" categorie={CATEGORIE} />
          </>
        )}
      />
    </>
  )
}
