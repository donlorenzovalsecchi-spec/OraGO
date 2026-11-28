import { useEffect, useState } from 'react'
import { Flag, Minus, Plus, RotateCcw, Undo2 } from 'lucide-react'
import SceltaSquadre, { NomeSquadra } from '../../components/SceltaSquadre'
import { leggi, scrivi, squadreIniziali, type SquadraStrumento } from '../../lib/strumenti'

interface Stato { squadre: SquadraStrumento[]; punti: number[]; manche: number[][]; storia: number[][] }

const iniziale = (): Stato => ({ squadre: squadreIniziali(2), punti: [0, 0], manche: [], storia: [] })

/** Segnapunti provvisorio: punti della manche in corso e manche chiuse. Resta solo su questo telefono. */
export default function Segnapunti() {
  const [st, setSt] = useState<Stato>(() => leggi('segnapunti', iniziale()))
  const [passo, setPasso] = useState(1)
  const [conferma, setConferma] = useState(false)
  useEffect(() => scrivi('segnapunti', st), [st])

  const aggiungi = (i: number, d: number) =>
    setSt((s) => ({ ...s, storia: [...s.storia.slice(-49), s.punti], punti: s.punti.map((p, j) => (j === i ? p + d : p)) }))
  const annulla = () => setSt((s) => (s.storia.length ? { ...s, punti: s.storia[s.storia.length - 1], storia: s.storia.slice(0, -1) } : s))
  const chiudiManche = () => setSt((s) => ({ ...s, manche: [...s.manche, s.punti], punti: s.punti.map(() => 0), storia: [] }))
  function quanti(n: number) {
    setSt((s) => {
      const base = squadreIniziali(n)
      return { squadre: base.map((b, i) => s.squadre[i] ?? b), punti: base.map((_, i) => s.punti[i] ?? 0), manche: s.manche.map((m) => base.map((_, i) => m[i] ?? 0)), storia: [] }
    })
  }
  const totali = st.squadre.map((_, i) => st.manche.reduce((t, m) => t + (m[i] ?? 0), 0) + st.punti[i])
  const max = Math.max(...totali)

  return (
    <>
      <h1>Segnapunti</h1>
      <p className="sotto">Per tenere i punti durante un gioco. Non va in classifica: alla fine il segnapunti autorizzato inserisce il risultato.</p>
      <SceltaSquadre squadre={st.squadre} onCambia={quanti} min={2} etichetta="Squadre" />
      <div className="fila-pulsanti" role="group" aria-label="Punti per tocco" style={{ marginBottom: 12 }}>
        {[1, 2, 5, 10].map((p) => <button key={p} aria-pressed={passo === p} className={`pulsante piccolo ${passo === p ? '' : 'leggero'}`} onClick={() => setPasso(p)}>±{p}</button>)}
      </div>
      {st.squadre.map((sq, i) => (
        <section key={i} className="scheda strumento" style={{ borderLeft: `6px solid ${sq.colore}` }}>
          <div className="riga">
            <NomeSquadra squadra={sq} onNome={(nome) => setSt((s) => ({ ...s, squadre: s.squadre.map((x, j) => (j === i ? { ...x, nome } : x)) }))} />
            {st.manche.length > 0 && <span className="sotto">Totale {totali[i]}{totali[i] === max && max > 0 ? ' 🏆' : ''}</span>}
          </div>
          <div className="riga segna">
            <button className="icona-btn grande" aria-label={`Togli ${passo} a ${sq.nome}`} onClick={() => aggiungi(i, -passo)}><Minus size={28} /></button>
            <div className="display-tempo" aria-live="polite" aria-label={`${sq.nome}: ${st.punti[i]} punti`}>{st.punti[i]}</div>
            <button className="icona-btn grande piena" aria-label={`Aggiungi ${passo} a ${sq.nome}`} onClick={() => aggiungi(i, passo)}><Plus size={28} /></button>
          </div>
        </section>
      ))}
      <div className="fila-pulsanti" style={{ marginBottom: 12 }}>
        <button className="pulsante secondario" disabled={!st.storia.length} onClick={annulla}><Undo2 size={20} aria-hidden /> Annulla</button>
        <button className="pulsante" onClick={chiudiManche}><Flag size={20} aria-hidden /> Chiudi manche {st.manche.length + 1}</button>
      </div>
      {st.manche.length > 0 && (
        <section className="scheda">
          <h2>Manche</h2>
          <div className="tabella-wrap">
            <table className="tabella-manche">
              <thead><tr><th scope="col">Manche</th>{st.squadre.map((s, i) => <th key={i} scope="col">{s.nome}</th>)}</tr></thead>
              <tbody>
                {st.manche.map((m, k) => <tr key={k}><th scope="row">{k + 1}</th>{m.map((p, i) => <td key={i}>{p}</td>)}</tr>)}
                <tr className="in-corso"><th scope="row">In corso</th>{st.punti.map((p, i) => <td key={i}>{p}</td>)}</tr>
                <tr className="totale"><th scope="row">Totale</th>{totali.map((p, i) => <td key={i}>{p}</td>)}</tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
      {conferma ? (
        <div className="fila-pulsanti">
          <button className="pulsante pericolo" onClick={() => { setSt((s) => ({ ...s, punti: s.punti.map(() => 0), manche: [], storia: [] })); setConferma(false) }}>Sì, azzera tutto</button>
          <button className="pulsante leggero" onClick={() => setConferma(false)}>No</button>
        </div>
      ) : (
        <button className="pulsante leggero" onClick={() => setConferma(true)}><RotateCcw size={20} aria-hidden /> Nuova partita</button>
      )}
    </>
  )
}
