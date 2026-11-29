import { useEffect, useState } from 'react'
import { Eye, EyeOff, Play, RotateCcw, Shuffle, Square, Volume2 } from 'lucide-react'
import AggiunteGioco from '../../components/AggiunteGioco'
import { Chips, Sbircia } from '../../components/Animazione'
import { DA_IMITARE } from '../../lib/mazzi'
import { SUONI, fermaSuono, type Suono } from '../../lib/suoni'
import { aCaso, mescola } from '../../lib/carte'
import { useAggiunte } from '../../lib/aggiunte'
import { leggi, scrivi } from '../../lib/strumenti'

type Modo = 'telefono' | 'voce'
const CATEGORIE = [...new Set(SUONI.map((s) => s.categoria))]
const CATEGORIE_VOCE = Object.keys(DA_IMITARE)

/** Ninna nanna dei suoni: il telefono fa un verso o un rumore (o lo pesca da imitare), il gruppo indovina */
export default function Suoni() {
  const [modo, setModo] = useState<Modo>(() => leggi('suoni.modo', 'telefono' as Modo))
  const [scelte, setScelte] = useState<string[]>(() => leggi('suoni.categorie', CATEGORIE as string[]))
  const [scelteVoce, setScelteVoce] = useState<string[]>(() => leggi('suoni.voce', CATEGORIE_VOCE))
  const [conScelte, setConScelte] = useState<boolean>(() => leggi('suoni.scelte', true))
  const [suono, setSuono] = useState<Suono | null>(null)
  const [opzioni, setOpzioni] = useState<string[]>([])
  const [vedi, setVedi] = useState(false)
  const [verso, setVerso] = useState<string | null>(null)
  const [indovinati, setIndovinati] = useState(0)
  const [giocati, setGiocati] = useState(0)
  useEffect(() => { scrivi('suoni.modo', modo); scrivi('suoni.categorie', scelte); scrivi('suoni.voce', scelteVoce); scrivi('suoni.scelte', conScelte) }, [modo, scelte, scelteVoce, conScelte])
  useEffect(() => fermaSuono, [])
  const aggiunte = useAggiunte('imitare')

  const disponibili = SUONI.filter((s) => (scelte.length ? scelte : CATEGORIE).includes(s.categoria))
  function nuovo() {
    if (!disponibili.length) return
    let s = aCaso(disponibili)
    if (s === suono && disponibili.length > 1) s = aCaso(disponibili.filter((x) => x !== suono))
    // Quattro risposte possibili, una giusta, prese preferibilmente dalla stessa categoria
    const simili = mescola(SUONI.filter((x) => x !== s && x.categoria === s.categoria))
    const altri = mescola(SUONI.filter((x) => x !== s && x.categoria !== s.categoria))
    setOpzioni(mescola([s.nome, ...[...simili, ...altri].slice(0, 3).map((x) => x.nome)]))
    setSuono(s); setVedi(false); setGiocati((n) => n + 1)
    fermaSuono(); s.suona()
  }
  const versiDi = (c: string) => [...DA_IMITARE[c], ...aggiunte.lista.filter((a) => a.categoria === c).map((a) => a.testo)]

  return (
    <>
      <h1>Ninna nanna dei suoni</h1>
      <div className="schede-giorni a-capo">
        <button type="button" aria-pressed={modo === 'telefono'} onClick={() => setModo('telefono')}><Volume2 size={16} aria-hidden /> Suona il telefono</button>
        <button type="button" aria-pressed={modo === 'voce'} onClick={() => { setModo('voce'); fermaSuono() }}>Versi da imitare</button>
      </div>

      {modo === 'telefono' ? (
        <>
          <p className="sotto">Alza il volume: il telefono fa un verso o un rumore e il gruppo deve indovinare che cos'è. Funziona anche senza rete.</p>
          {suono && (
            <section className="scheda criterio-segreto" aria-live="polite">
              <p className="sotto" style={{ marginTop: 0 }}>Suono n. {giocati} · {suono.categoria}</p>
              {conScelte && !vedi && (
                <ol className="opzioni-suono">
                  {opzioni.map((o, i) => <li key={o}><strong>{'ABCD'[i]}</strong> {o}</li>)}
                </ol>
              )}
              {vedi ? <p className="carta-parola">{suono.nome}</p> : <p className="criterio-testo coperto"><Volume2 size={36} aria-hidden /> Che cos'è?</p>}
              <div className="fila-pulsanti" style={{ justifyContent: 'center' }}>
                <button type="button" className="pulsante" onClick={() => { fermaSuono(); suono.suona() }}><RotateCcw size={18} aria-hidden /> Riascolta</button>
                <button type="button" className="pulsante leggero" onClick={fermaSuono}><Square size={18} aria-hidden /> Stop</button>
                <button type="button" className="pulsante leggero" onClick={() => setVedi(!vedi)}>{vedi ? <><EyeOff size={18} aria-hidden /> Nascondi</> : <><Eye size={18} aria-hidden /> Risposta</>}</button>
              </div>
              {vedi && (
                <div className="fila-pulsanti" style={{ justifyContent: 'center', marginTop: 8 }}>
                  <button type="button" className="pulsante piccolo" onClick={() => { setIndovinati((n) => n + 1); nuovo() }}>Indovinato! Avanti</button>
                </div>
              )}
            </section>
          )}
          <button className="pulsante pieno lancia" onClick={nuovo} disabled={!disponibili.length}><Play size={22} aria-hidden /> {suono ? 'Suono dopo' : 'Fai partire un suono'}</button>
          {giocati > 0 && <p className="sotto" style={{ textAlign: 'center' }}>Indovinati {indovinati} su {giocati}</p>}

          <section className="scheda">
            <h2>Suoni</h2>
            <Chips opzioni={CATEGORIE as string[]} scelte={scelte} onCambia={setScelte} />
            <label className="riga" style={{ gap: 10, marginTop: 12, cursor: 'pointer' }}>
              <input type="checkbox" checked={conScelte} onChange={(e) => setConScelte(e.target.checked)} style={{ width: 22, height: 22 }} />
              <span>Mostra quattro risposte possibili (per i più piccoli)</span>
            </label>
            <p className="sotto" style={{ marginBottom: 0 }}>{disponibili.length} suoni. Sono creati dal telefono, non registrati: alcuni sono «disegnati» con il suono, ed è parte del divertimento!</p>
          </section>
          <details className="scheda">
            <summary><strong>Ascoltali tutti prima di giocare</strong></summary>
            <ul className="lista">
              {SUONI.map((s) => (
                <li key={s.nome} className="riga"><span className="cresce">{s.nome} <span className="sotto">· {s.categoria}</span></span>
                  <button className="icona-btn" aria-label={`Ascolta: ${s.nome}`} onClick={() => { fermaSuono(); s.suona() }}><Play size={18} /></button></li>
              ))}
            </ul>
          </details>
        </>
      ) : (
        <>
          <p className="sotto">Un animatore (o un ragazzo) guarda il verso e lo fa con la voce, a occhi chiusi del gruppo o dietro un telo: gli altri indovinano. Variante ninna nanna: tutti sdraiati a occhi chiusi, i suoni si fanno sempre più piano.</p>
          <section className="scheda criterio-segreto" aria-live="polite">
            {verso ? <Sbircia>{verso}</Sbircia> : <p className="criterio-testo coperto"><Volume2 size={36} aria-hidden /> Pesca un verso</p>}
          </section>
          <button className="pulsante pieno lancia" onClick={() => setVerso(aCaso((scelteVoce.length ? scelteVoce : CATEGORIE_VOCE).flatMap(versiDi)))}><Shuffle size={22} aria-hidden /> Pesca un verso da imitare</button>
          <section className="scheda">
            <h2>Versi</h2>
            <Chips opzioni={CATEGORIE_VOCE} scelte={scelteVoce} onCambia={setScelteVoce} />
            <p className="sotto" style={{ marginBottom: 0 }}>{(scelteVoce.length ? scelteVoce : CATEGORIE_VOCE).reduce((n, c) => n + versiDi(c).length, 0)} versi e rumori.</p>
          </section>
          <AggiunteGioco titolo="Versi aggiunti da voi" {...aggiunte} etichetta="Verso o rumore" esempio="Es. il don che chiama per la merenda" categorie={CATEGORIE_VOCE} />
        </>
      )}
    </>
  )
}
