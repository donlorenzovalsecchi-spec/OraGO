import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, Moon, Play, RotateCcw, Settings, Skull, Square, Sun, Users } from 'lucide-react'
import { Contatore, NomiGiocatori, PassaTelefono, elencoNomi } from '../../components/Animazione'
import { NARRATORE, RUOLI_LUPUS, mescola } from '../../lib/carte'
import { formatoTempo, leggi, preparaAudio, scrivi, suonaAllarme, useSchermoAcceso, useTic } from '../../lib/strumenti'

type Fase = 'prepara' | 'ruoli' | 'narratore'
interface Giocatore { nome: string; ruolo: string; fuori: boolean }

const SPECIALI = ['veggente', 'guardia', 'cacciatore', 'medium', 'innamorati', 'scemo']
const ORDINE_NOTTE = ['innamorati', 'lupo', 'guardia', 'veggente', 'medium']
const posti = (r: string) => (r === 'innamorati' ? 2 : 1)

/** Lupus (assassino nel villaggio): ruoli segreti passando il telefono e guida per il narratore */
export default function Lupus() {
  const [n, setN] = useState<number>(() => leggi('lupus.n', 10))
  const [nomi, setNomi] = useState<string>(() => leggi('lupus.nomi', ''))
  const [lupi, setLupi] = useState<number>(() => leggi('lupus.lupi', 2))
  const [speciali, setSpeciali] = useState<string[]>(() => leggi('lupus.speciali', ['veggente', 'guardia']))
  const [fase, setFase] = useState<Fase>(() => leggi('lupus.fase', 'prepara' as Fase))
  const [giocatori, setGiocatori] = useState<Giocatore[]>(() => leggi('lupus.giocatori', [] as Giocatore[]))
  const [notte, setNotte] = useState<number>(() => leggi('lupus.notte', 1))
  const [vediRuoli, setVediRuoli] = useState(false)
  const [durata, setDurata] = useState(180)
  const [fine, setFine] = useState<number | null>(null)
  const adesso = useTic(fine !== null)
  useSchermoAcceso(fase === 'narratore')
  useEffect(() => {
    scrivi('lupus.n', n); scrivi('lupus.nomi', nomi); scrivi('lupus.lupi', lupi); scrivi('lupus.speciali', speciali)
    scrivi('lupus.fase', fase); scrivi('lupus.giocatori', giocatori); scrivi('lupus.notte', notte)
  }, [n, nomi, lupi, speciali, fase, giocatori, notte])

  const resto = fine ? Math.max(0, fine - adesso) : durata * 1000
  const suonato = useRef(0)
  useEffect(() => { if (fine && resto <= 0 && suonato.current !== fine) { suonato.current = fine; suonaAllarme(); setFine(null) } }, [fine, resto])

  const usati = lupi + speciali.reduce((s, r) => s + posti(r), 0)
  const cittadini = n - usati
  const consigliati = Math.max(1, Math.round(n / 4.5))

  function distribuisci() {
    const ruoli = [...Array(lupi).fill('lupo'), ...speciali.flatMap((r) => Array(posti(r)).fill(r)), ...Array(Math.max(0, cittadini)).fill('cittadino')]
    const mescolati = mescola(ruoli)
    setGiocatori(elencoNomi(nomi, n).map((nome, i) => ({ nome, ruolo: mescolati[i], fuori: false })))
    setNotte(1); setVediRuoli(false); setFine(null); setFase('ruoli')
  }
  function cambiaSpeciale(r: string) {
    setSpeciali((l) => (l.includes(r) ? l.filter((x) => x !== r) : [...l, r]))
  }

  if (fase === 'ruoli') {
    return (
      <>
        <h1>Lupus</h1>
        <PassaTelefono nomi={giocatori.map((g) => g.nome)} fine="Passa il telefono al narratore" onFine={() => setFase('narratore')}
          segreto={(i) => {
            const g = giocatori[i], r = RUOLI_LUPUS[g.ruolo]
            const compagni = giocatori.filter((x, j) => j !== i && x.ruolo === g.ruolo && (g.ruolo === 'lupo' || g.ruolo === 'innamorati'))
            return (
              <>
                <p className="sotto" style={{ marginTop: 0 }}>{g.nome}, sei</p>
                <p className="carta-parola" style={{ color: r.squadra === 'lupi' ? 'var(--urgente)' : 'var(--accento-testo)' }}>{r.nome}</p>
                <p>{r.descrizione}</p>
                {compagni.length > 0 && <p><strong>{g.ruolo === 'lupo' ? 'Gli altri lupi' : 'Il tuo innamorato'}:</strong> {compagni.map((c) => c.nome).join(', ')}</p>}
              </>
            )
          }} />
        <button className="pulsante leggero pieno" onClick={() => setFase('prepara')}>Annulla e torna alle impostazioni</button>
      </>
    )
  }

  if (fase === 'narratore') {
    const vivi = giocatori.filter((g) => !g.fuori)
    const lupiVivi = vivi.filter((g) => g.ruolo === 'lupo').length
    const altri = vivi.length - lupiVivi
    const vincitore = lupiVivi === 0 ? 'Il villaggio ha vinto: tutti i lupi sono stati scoperti!' : lupiVivi >= altri ? 'I lupi hanno vinto: sono tanti quanti gli altri.' : null
    const inGioco = new Set(giocatori.map((g) => g.ruolo))
    const copione = ORDINE_NOTTE.filter((r) => inGioco.has(r) && (r !== 'innamorati' || notte === 1))
    return (
      <>
        <h1>Lupus · narratore</h1>
        {vincitore && <section className="scheda criterio-segreto"><p className="criterio-testo" style={{ marginBottom: 0 }}>{vincitore}</p></section>}
        <section className="scheda">
          <div className="riga" style={{ justifyContent: 'space-between' }}>
            <span>Lupi in gioco</span><strong className="numero-grande" style={{ color: 'var(--urgente)' }}>{lupiVivi}</strong>
          </div>
          <div className="riga" style={{ justifyContent: 'space-between', marginTop: 8 }}>
            <span>Altri in gioco</span><strong className="numero-grande">{altri}</strong>
          </div>
        </section>

        <section className="scheda">
          <h2 className="riga" style={{ gap: 8 }}><Moon size={22} aria-hidden /> Notte {notte}</h2>
          <ol style={{ paddingLeft: 20, margin: 0 }}>
            <li>{NARRATORE.inizio[1]}</li>
            {copione.map((r) => <li key={r}>{RUOLI_LUPUS[r].notte}</li>)}
          </ol>
          <h2 className="riga" style={{ gap: 8, marginTop: 16 }}><Sun size={22} aria-hidden /> Giorno</h2>
          <ol style={{ paddingLeft: 20, margin: 0 }}>
            {NARRATORE.giorno.map((t) => <li key={t}>{t}</li>)}
            {inGioco.has('cacciatore') && <li>Se viene eliminato il cacciatore, sceglie subito chi portare con sé.</li>}
            {inGioco.has('innamorati') && <li>Se viene eliminato un innamorato, esce anche l'altro.</li>}
            {inGioco.has('scemo') && <li>Se il villaggio vota lo scemo del villaggio, lui si rivela e resta in gioco senza più votare.</li>}
          </ol>
          <div className="riga" style={{ justifyContent: 'space-between', marginTop: 16 }}>
            <span>Discussione</span><strong className="numero-grande">{formatoTempo(resto, false)}</strong>
          </div>
          {!fine && (
            <div className="schede-giorni a-capo" style={{ marginTop: 8 }}>
              {[120, 180, 300].map((d) => <button key={d} type="button" aria-pressed={durata === d} onClick={() => setDurata(d)}>{d / 60} min</button>)}
            </div>
          )}
          <div className="fila-pulsanti" style={{ marginTop: 8 }}>
            {fine
              ? <button className="pulsante leggero" onClick={() => setFine(null)}><Square size={18} aria-hidden /> Ferma</button>
              : <button className="pulsante" onClick={() => { preparaAudio(); setFine(Date.now() + durata * 1000) }}><Play size={18} aria-hidden /> Avvia la discussione</button>}
            <button className="pulsante leggero" onClick={() => { setNotte(notte + 1); setFine(null) }}><Moon size={18} aria-hidden /> Notte {notte + 1}</button>
          </div>
        </section>

        <section className="scheda">
          <div className="riga" style={{ justifyContent: 'space-between' }}>
            <h2 style={{ margin: 0 }}>Giocatori</h2>
            <button className="pulsante leggero piccolo" aria-pressed={vediRuoli} onClick={() => setVediRuoli(!vediRuoli)}>
              {vediRuoli ? <><EyeOff size={16} aria-hidden /> Nascondi ruoli</> : <><Eye size={16} aria-hidden /> Mostra ruoli</>}
            </button>
          </div>
          <p className="sotto">Tocca un nome quando viene eliminato (di nuovo per rimetterlo).</p>
          <ul className="lista">
            {giocatori.map((g, i) => (
              <li key={i}>
                <button type="button" className="riga" aria-pressed={g.fuori}
                  onClick={() => setGiocatori((l) => l.map((x, j) => (j === i ? { ...x, fuori: !x.fuori } : x)))}
                  style={{ width: '100%', background: 'none', border: 0, padding: 0, font: 'inherit', color: 'inherit', textAlign: 'left', cursor: 'pointer', gap: 8, minHeight: 32 }}>
                  {g.fuori ? <Skull size={18} aria-label="Eliminato" /> : <Users size={18} aria-hidden />}
                  <span className="cresce" style={{ textDecoration: g.fuori ? 'line-through' : undefined, opacity: g.fuori ? 0.6 : 1 }}>{g.nome}</span>
                  {vediRuoli && <strong style={{ color: g.ruolo === 'lupo' ? 'var(--urgente)' : 'var(--testo-2)' }}>{RUOLI_LUPUS[g.ruolo].nome}</strong>}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <details className="scheda">
          <summary><strong>Vittoria e consigli</strong></summary>
          <ul style={{ paddingLeft: 20, marginBottom: 0 }}>{[...NARRATORE.vittoria, ...NARRATORE.consigli].map((t) => <li key={t}>{t}</li>)}</ul>
        </details>

        <button className="pulsante pieno lancia" onClick={distribuisci}><RotateCcw size={20} aria-hidden /> Nuova partita, nuovi ruoli</button>
        <button className="pulsante leggero pieno" onClick={() => setFase('prepara')}><Settings size={18} aria-hidden /> Cambia impostazioni</button>
      </>
    )
  }

  return (
    <>
      <h1>Lupus</h1>
      <details className="scheda">
        <summary><strong>Come si gioca</strong></summary>
        <ul style={{ paddingLeft: 20, marginBottom: 0 }}>
          {NARRATORE.inizio.map((t) => <li key={t}>{t}</li>)}
          <li>Ogni giocatore riceve un ruolo segreto passando il telefono: lo legge, lo nasconde e lo passa al vicino.</li>
          <li>Di notte agiscono i lupi e i ruoli speciali; di giorno il villaggio discute e vota chi eliminare.</li>
          {NARRATORE.vittoria.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </details>

      <section className="scheda">
        <h2>Giocatori</h2>
        <Contatore etichetta="Quanti giocano" valore={n} min={5} max={40} onCambia={setN} aiuto="Il narratore non si conta." />
        <NomiGiocatori nomi={nomi} onCambia={setNomi} />
      </section>

      <section className="scheda">
        <h2>Ruoli</h2>
        <Contatore etichetta="Lupi" valore={lupi} min={1} max={Math.max(1, Math.floor(n / 2) - 1)} onCambia={setLupi} aiuto={`Consigliati per ${n} giocatori: ${consigliati}.`} />
        <ul className="lista">
          {SPECIALI.map((r) => (
            <li key={r}>
              <label className="riga" style={{ gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}>
                <input type="checkbox" checked={speciali.includes(r)} onChange={() => cambiaSpeciale(r)} style={{ width: 22, height: 22, marginTop: 2, flex: 'none' }} />
                <span><strong>{r === 'innamorati' ? 'Innamorati (due)' : RUOLI_LUPUS[r].nome}</strong><br /><span className="sotto">{RUOLI_LUPUS[r].descrizione}</span></span>
              </label>
            </li>
          ))}
        </ul>
        <p style={{ marginBottom: 0, color: cittadini < 0 ? 'var(--urgente)' : undefined }}>
          {cittadini < 0 ? `Troppi ruoli: togline ${-cittadini}.` : `Cittadini semplici: ${cittadini}.`}
        </p>
      </section>

      <button className="pulsante pieno lancia" onClick={distribuisci} disabled={cittadini < 0}><Play size={22} aria-hidden /> Distribuisci i ruoli</button>
      {giocatori.length > 0 && <button className="pulsante leggero pieno" onClick={() => setFase('narratore')}>Torna alla partita in corso</button>}
    </>
  )
}
