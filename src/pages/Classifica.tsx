import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Plus, Trophy } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { supabase } from '../lib/supabase'
import { calcolaClassifica, caricaPunteggi, classificaBuoneAzioni, isSegnapunti, PREMIO_BUONE_AZIONI } from '../lib/giochi'
import { giornoBreve } from '../lib/date'
import { messaggioErrore } from '../lib/errori'
import type { Punteggio, Squadra } from '../lib/tipi'
import { Caricamento, Messaggio } from '../components/Comuni'

/** Classifica delle squadre di una fascia, con gli ultimi risultati */
export default function Classifica() {
  const { profilo, fasce, settimane, isCoordinatore } = useSessione()
  const [fascia, setFascia] = useState(profilo?.fascia_id ?? fasce[0]?.id ?? 0)
  const [squadre, setSquadre] = useState<Squadra[] | null>(null)
  const [punteggi, setPunteggi] = useState<Punteggio[]>([])
  const [segna, setSegna] = useState(false)
  const [errore, setErrore] = useState('')

  useEffect(() => {
    if (profilo) isSegnapunti(profilo.id, isCoordinatore).then(setSegna)
  }, [profilo, isCoordinatore])

  useEffect(() => {
    if (!fascia) return
    let vivo = true
    Promise.all([
      supabase.from('squadre').select('*').eq('fascia_id', fascia).eq('attiva', true).order('ordine'),
      caricaPunteggi(fascia),
    ]).then(([s, p]) => {
      if (!vivo) return
      if (s.error) setErrore(messaggioErrore(s.error))
      setSquadre((s.data as Squadra[]) ?? [])
      setPunteggi(p)
    }).catch((e) => vivo && setErrore(messaggioErrore(e)))
    return () => { vivo = false }
  }, [fascia])

  const [adesso] = useState(() => Date.now())
  const classifica = squadre ? calcolaClassifica(squadre, punteggi, settimane, adesso) : []
  const buone = squadre ? classificaBuoneAzioni(squadre, punteggi) : []
  const ultimi = punteggi.filter((p) => !p.annullato)
  // Risultati raggruppati per gioco, i più recenti prima
  const gruppi = [...new Map(ultimi.map((p) => [p.risultato_id, ultimi.filter((x) => x.risultato_id === p.risultato_id)])).values()].slice(0, 15)

  return (
    <>
      <h1>Classifica</h1>
      <div className="campo">
        <label htmlFor="cl-fascia">Fascia</label>
        <select id="cl-fascia" value={fascia} onChange={(e) => { setSquadre(null); setFascia(Number(e.target.value)) }}>
          {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
        </select>
      </div>
      <Messaggio tipo="errore">{errore}</Messaggio>
      {isCoordinatore && (
        <Link to={`/info/classifica/risultato?fascia=${fascia}&modo=buone`} className="pulsante secondario pieno" style={{ marginBottom: 12 }}>
          <Heart size={20} aria-hidden /> Punti buone azioni
        </Link>
      )}
      {segna && (
        <Link to={`/info/classifica/risultato?fascia=${fascia}`} className="pulsante pieno" style={{ marginBottom: 12 }}>
          <Plus size={20} aria-hidden /> Inserisci punteggi o penalità
        </Link>
      )}
      {!squadre ? <Caricamento /> : squadre.length === 0 ? (
        <p className="vuoto">Le squadre di questa fascia non sono ancora state create.</p>
      ) : (
        <section className="scheda">
          <h2><Trophy size={22} aria-hidden /> Classifica generale</h2>
          <ol className="classifica">
            {classifica.map((r) => (
              <li key={r.squadra.id}>
                <span className={`pos ${r.posizione === 1 ? 'primo' : ''}`} aria-label={`${r.posizione}º posto`}>{r.posizione}</span>
                <span className="pallino" style={{ background: r.squadra.colore }} aria-hidden />
                <span className="cresce" style={{ flex: 1 }}><strong>{r.squadra.nome}</strong><span className="sotto" style={{ display: 'block' }}>{r.giochi === 1 ? '1 gioco' : `${r.giochi} giochi`}{r.premi ? ` · ${r.premi} ${r.premi === 1 ? 'premio' : 'premi'} buone azioni` : ''}</span></span>
                <span className="punti">{r.punti}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {squadre && squadre.length > 0 && (
        <section className="scheda">
          <h2><Heart size={22} aria-hidden /> Buone azioni</h2>
          <p className="sotto" style={{ marginTop: 0 }}>Punti dati dai coordinatori. Ogni settimana la squadra con più punti buone azioni riceve {PREMIO_BUONE_AZIONI} punti nella classifica generale.</p>
          <ol className="classifica">
            {buone.map((r) => (
              <li key={r.squadra.id}>
                <span className={`pos ${r.posizione === 1 && r.punti > 0 ? 'primo' : ''}`} aria-label={`${r.posizione}º posto`}>{r.posizione}</span>
                <span className="pallino" style={{ background: r.squadra.colore }} aria-hidden />
                <span style={{ flex: 1 }}><strong>{r.squadra.nome}</strong></span>
                <span className="punti">{r.punti}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {gruppi.length > 0 && squadre && (
        <section className="scheda">
          <h2>Ultimi risultati</h2>
          <ul className="lista">
            {gruppi.map((g) => (
              <li key={g[0].risultato_id}>
                <strong>{g[0].nome_gioco}</strong>{g[0].categoria === 'buone_azioni' && <span className="badge ok" style={{ marginLeft: 6 }}>Buone azioni</span>} <span className="sotto">· {giornoBreve(g[0].giorno)}</span>
                {g[0].motivo && <span className="sotto" style={{ display: 'block' }}>{g[0].motivo}</span>}
                <span style={{ display: 'block', fontSize: '0.92rem' }}>
                  {[...g].sort((a, b) => (a.posizione ?? 99) - (b.posizione ?? 99)).map((p) =>
                    `${p.posizione ? `${p.posizione}º ` : ''}${squadre.find((s) => s.id === p.squadra_id)?.nome ?? ''} ${p.punti > 0 ? '+' : ''}${p.punti}`).join(' · ')}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
