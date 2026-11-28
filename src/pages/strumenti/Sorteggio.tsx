import { useEffect, useState } from 'react'
import { RotateCcw, Shuffle, Users } from 'lucide-react'
import SceltaSquadre, { NomeSquadra } from '../../components/SceltaSquadre'
import { casuale, leggi, scrivi, squadreIniziali, type SquadraStrumento } from '../../lib/strumenti'

/** Mescola una copia della lista (Fisher–Yates con il generatore crittografico) */
function mescola<T>(lista: T[]): T[] {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) { const j = casuale(i + 1) - 1; [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** Colore chiaro (es. giallo): serve testo scuro per il contrasto */
function chiaro(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150
}

/** Sorteggio: estrae una squadra a caso (anche l'ordine di uscita) o divide un elenco di nomi in squadre */
export default function Sorteggio() {
  const [modo, setModo] = useState<'estrai' | 'dividi'>(() => leggi('sorteggio.modo', 'estrai'))
  const [squadre, setSquadre] = useState<SquadraStrumento[]>(() => leggi('sorteggio.squadre', squadreIniziali(4)))
  const [senzaRipetere, setSenzaRipetere] = useState(() => leggi('sorteggio.senza-ripetere', true))
  const [uscite, setUscite] = useState<number[]>([])
  const [ultima, setUltima] = useState<number | null>(null)
  const [estrazione, setEstrazione] = useState(0)
  // I nomi dei ragazzi restano solo in memoria: non vengono salvati sul telefono
  const [nomi, setNomi] = useState('')
  const [gruppi, setGruppi] = useState<string[][]>([])
  useEffect(() => { scrivi('sorteggio.modo', modo); scrivi('sorteggio.squadre', squadre); scrivi('sorteggio.senza-ripetere', senzaRipetere) }, [modo, squadre, senzaRipetere])

  function quante(n: number) {
    const base = squadreIniziali(n)
    setSquadre(base.map((b, i) => squadre[i] ?? b))
    setUscite([]); setUltima(null); setGruppi([])
  }
  const rimaste = squadre.map((_, i) => i).filter((i) => !senzaRipetere || !uscite.includes(i))
  function estrai() {
    if (!rimaste.length) return
    const i = rimaste[casuale(rimaste.length) - 1]
    setUltima(i); setUscite((u) => [...u, i]); setEstrazione((x) => x + 1)
    navigator.vibrate?.(60)
  }
  const ricomincia = () => { setUscite([]); setUltima(null) }

  const elenco = nomi.split(/\n|,|;/).map((x) => x.trim()).filter(Boolean)
  function dividi() {
    const g: string[][] = squadre.map(() => [])
    mescola(elenco).forEach((n, k) => g[k % squadre.length].push(n))
    setGruppi(g)
  }

  const sq = ultima !== null ? squadre[ultima] : null
  return (
    <>
      <h1>Sorteggio</h1>
      <div className="fila-pulsanti" role="group" aria-label="Cosa sorteggiare" style={{ marginBottom: 12 }}>
        <button aria-pressed={modo === 'estrai'} className={`pulsante piccolo ${modo === 'estrai' ? '' : 'leggero'}`} onClick={() => setModo('estrai')}>Squadra a caso</button>
        <button aria-pressed={modo === 'dividi'} className={`pulsante piccolo ${modo === 'dividi' ? '' : 'leggero'}`} onClick={() => setModo('dividi')}>Dividi un gruppo</button>
      </div>

      <section className="scheda">
        <SceltaSquadre squadre={squadre} onCambia={quante} min={2} etichetta="Squadre" />
        <div className="strumento" style={{ gap: 8 }}>
          {squadre.map((s, i) => (
            <div className="riga" key={i}>
              <NomeSquadra squadra={s} onNome={(nome) => setSquadre(squadre.map((x, j) => (j === i ? { ...x, nome } : x)))} />
            </div>
          ))}
        </div>
      </section>

      {modo === 'estrai' ? (
        <>
          <label className="riga" style={{ gap: 8, margin: '4px 0 12px' }}>
            <input type="checkbox" checked={senzaRipetere} onChange={(e) => { setSenzaRipetere(e.target.checked); ricomincia() }} />
            Senza ripetere (per decidere l'ordine di gioco)
          </label>
          <button className="pulsante pieno lancia" onClick={estrai} disabled={!rimaste.length}>
            <Shuffle size={24} aria-hidden /> {rimaste.length ? 'Estrai una squadra' : 'Tutte estratte'}
          </button>
          {sq && (
            <div key={estrazione} className="scheda estratta" style={{ background: sq.colore, color: chiaro(sq.colore) ? '#111827' : '#fff', textShadow: chiaro(sq.colore) ? 'none' : undefined }} aria-live="polite">
              {senzaRipetere && <span>{uscite.length}ª estratta</span>}
              <strong>{sq.nome}</strong>
            </div>
          )}
          {senzaRipetere && uscite.length > 0 && (
            <section className="scheda">
              <h2>Ordine di uscita</h2>
              <ol style={{ margin: 0 }}>{uscite.map((i, k) => <li key={k}>{squadre[i]?.nome}</li>)}</ol>
            </section>
          )}
          {uscite.length > 0 && <button className="pulsante leggero" onClick={ricomincia}><RotateCcw size={18} aria-hidden /> Ricomincia</button>}
        </>
      ) : (
        <>
          <div className="campo">
            <label htmlFor="sorteggio-nomi">Nomi da dividere (uno per riga o separati da virgola)</label>
            <textarea id="sorteggio-nomi" rows={6} value={nomi} onChange={(e) => { setNomi(e.target.value); setGruppi([]) }} />
            <p className="sotto">{elenco.length} nomi. Non vengono salvati: chiudendo la pagina si cancellano.</p>
          </div>
          <button className="pulsante pieno lancia" onClick={dividi} disabled={elenco.length < squadre.length}>
            <Users size={24} aria-hidden /> Dividi a caso in {squadre.length} squadre
          </button>
          {gruppi.map((g, i) => (
            <section key={i} className="scheda" style={{ borderLeft: `6px solid ${squadre[i]?.colore}` }}>
              <h2>{squadre[i]?.nome} <span className="sotto">({g.length})</span></h2>
              <p style={{ margin: 0 }}>{g.join(', ')}</p>
            </section>
          ))}
        </>
      )}
    </>
  )
}
