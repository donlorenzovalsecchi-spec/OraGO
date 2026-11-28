import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useSessione } from '../context/Sessione'
import { supabase } from '../lib/supabase'
import { caricaGiochi, caricaListeGiochi, caricaSlot, puntiPer } from '../lib/giochi'
import { oggiISO } from '../lib/date'
import { messaggioErrore } from '../lib/errori'
import type { Gioco, Squadra, TipoGioco } from '../lib/tipi'
import { Caricamento, Messaggio } from '../components/Comuni'

const AL_MOMENTO = 'al-momento'

/** Posizioni in stile gara: a pari arrivo stessa posizione, la successiva salta (1, 1, 3) */
function normalizza(scelte: Map<number, number>): Map<number, number> {
  const valori = [...scelte.values()]
  return new Map([...scelte].map(([s, v]) => [s, 1 + valori.filter((x) => x < v).length]))
}

/** Inserimento dei punteggi di un gioco o di una penalità/bonus (solo animatori autorizzati) */
export default function InserisciRisultato() {
  const [query] = useSearchParams()
  const navigate = useNavigate()
  const { fasce, profilo, isCoordinatore } = useSessione()
  const [fascia, setFascia] = useState(Number(query.get('fascia')) || profilo?.fascia_id || fasce[0]?.id || 0)
  const [modo, setModo] = useState<'gioco' | 'penalita' | 'buone'>(query.get('modo') === 'buone' && isCoordinatore ? 'buone' : 'gioco')
  const [squadre, setSquadre] = useState<Squadra[] | null>(null)
  const [tipi, setTipi] = useState<TipoGioco[]>([])
  const [giochi, setGiochi] = useState<Gioco[]>([])
  const [giorno, setGiorno] = useState(oggiISO())
  const [scelto, setScelto] = useState(AL_MOMENTO)
  const [nome, setNome] = useState('')
  const [tipo, setTipo] = useState(0)
  const [arrivi, setArrivi] = useState<Map<number, number>>(new Map())
  const [squadraPen, setSquadraPen] = useState(0)
  const [segno, setSegno] = useState<-1 | 1>(-1)
  const [punti, setPunti] = useState(10)
  const [motivo, setMotivo] = useState('')
  const [errore, setErrore] = useState('')
  const [invio, setInvio] = useState(false)

  useEffect(() => {
    caricaListeGiochi().then(({ tipi }) => { setTipi(tipi); setTipo((t) => t || tipi[0]?.id || 0) }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!fascia) return
    supabase.from('squadre').select('*').eq('fascia_id', fascia).eq('attiva', true).order('ordine')
      .then(({ data }) => { const s = (data as Squadra[]) ?? []; setSquadre(s); setSquadraPen(s[0]?.id ?? 0); setArrivi(new Map()) })
  }, [fascia])

  useEffect(() => {
    if (!fascia) return
    caricaSlot({ giorno, fasciaId: fascia })
      .then((s) => caricaGiochi(s.map((x) => x.id)))
      .then((g) => { const ok = g.filter((x) => x.stato === 'approvato' && x.fascia_id === fascia); setGiochi(ok); setScelto(ok[0]?.id ?? AL_MOMENTO) })
      .catch(() => setGiochi([]))
  }, [fascia, giorno])

  const gioco = giochi.find((g) => g.id === scelto)
  const tipoGioco = tipi.find((t) => t.id === (gioco?.tipo_gioco_id ?? tipo))
  const posizioni = useMemo(() => normalizza(arrivi), [arrivi])

  function arrivo(squadra: number, v: string) {
    const n = new Map(arrivi)
    if (v) n.set(squadra, Number(v))
    else n.delete(squadra)
    setArrivi(n)
  }

  async function salva(e: FormEvent) {
    e.preventDefault()
    setErrore('')
    setInvio(true)
    const r = modo === 'gioco'
      ? await supabase.rpc('registra_risultato', {
        p_fascia: fascia, p_gioco: gioco?.id ?? null, p_nome: gioco?.nome ?? nome, p_tipo: gioco?.tipo_gioco_id ?? tipo, p_giorno: giorno,
        p_posizioni: [...posizioni].map(([squadra, posizione]) => ({ squadra, posizione })),
      })
      : modo === 'buone'
        ? await supabase.rpc('registra_buona_azione', { p_squadra: squadraPen, p_punti: Math.abs(punti), p_motivo: motivo, p_giorno: giorno })
        : await supabase.rpc('registra_penalita', { p_squadra: squadraPen, p_punti: segno * Math.abs(punti), p_motivo: motivo })
    setInvio(false)
    if (r.error) { setErrore(messaggioErrore(r.error)); return }
    navigate(-1)
  }

  if (!squadre) return <Caricamento />
  const n = squadre.length

  return (
    <>
      <h1>Inserisci punteggi</h1>
      <div className="campo">
        <label htmlFor="ir-fascia">Fascia</label>
        <select id="ir-fascia" value={fascia} onChange={(e) => setFascia(Number(e.target.value))}>
          {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
        </select>
      </div>
      <div className="schede-giorni" style={{ flexWrap: 'wrap' }}>
        <button type="button" aria-pressed={modo === 'gioco'} onClick={() => setModo('gioco')}>Risultato di un gioco</button>
        <button type="button" aria-pressed={modo === 'penalita'} onClick={() => { setModo('penalita'); setSegno(-1) }}>Penalità o bonus</button>
        {isCoordinatore && <button type="button" aria-pressed={modo === 'buone'} onClick={() => { setModo('buone'); setSegno(1) }}>Buone azioni</button>}
      </div>
      {n === 0 ? <p className="vuoto">Le squadre di questa fascia non sono ancora state create.</p> : (
        <form className="scheda" onSubmit={salva}>
          {modo === 'gioco' ? (
            <>
              <div className="campo"><label htmlFor="ir-giorno">Giorno</label>
                <input id="ir-giorno" type="date" value={giorno} onChange={(e) => setGiorno(e.target.value)} /></div>
              <div className="campo"><label htmlFor="ir-gioco">Gioco</label>
                <select id="ir-gioco" value={scelto} onChange={(e) => setScelto(e.target.value)}>
                  {giochi.map((g) => <option key={g.id} value={g.id}>{g.nome} ({tipi.find((t) => t.id === g.tipo_gioco_id)?.nome})</option>)}
                  <option value={AL_MOMENTO}>Gioco fatto al momento…</option>
                </select></div>
              {scelto === AL_MOMENTO && (
                <>
                  <div className="campo"><label htmlFor="ir-nome">Nome del gioco</label>
                    <input id="ir-nome" required minLength={2} value={nome} onChange={(e) => setNome(e.target.value)} /></div>
                  <div className="campo"><label htmlFor="ir-tipo">Tipo</label>
                    <select id="ir-tipo" value={tipo} onChange={(e) => setTipo(Number(e.target.value))}>
                      {tipi.map((t) => <option key={t.id} value={t.id}>{t.nome} ({t.punti.join(', ')})</option>)}
                    </select></div>
                </>
              )}
              <p className="sotto">Per ogni squadra scegli il posto. A pari merito dai lo stesso posto: prendono gli stessi punti e la squadra dopo scala (1º, 1º, 3º).</p>
              <ul className="lista">
                {squadre.map((s) => {
                  const pos = posizioni.get(s.id)
                  return (
                    <li key={s.id} className="riga">
                      <span className="pallino" style={{ background: s.colore }} aria-hidden />
                      <span className="cresce" style={{ flex: 1 }}><strong>{s.nome}</strong>
                        {pos && <span className="sotto" style={{ display: 'block' }}>{pos}º · {puntiPer(tipoGioco, pos)} punti</span>}</span>
                      <select aria-label={`Posto di ${s.nome}`} value={arrivi.get(s.id) ?? ''} onChange={(e) => arrivo(s.id, e.target.value)}
                        style={{ minHeight: 44, borderRadius: 10, border: '1.5px solid var(--bordo)', padding: '0 10px', background: 'var(--superficie)' }}>
                        <option value="">Non ha giocato</option>
                        {Array.from({ length: n }, (_, i) => <option key={i} value={i + 1}>{i + 1}º</option>)}
                      </select>
                    </li>
                  )
                })}
              </ul>
            </>
          ) : (
            <>
              <div className="campo"><label htmlFor="ir-sq">Squadra</label>
                <select id="ir-sq" value={squadraPen} onChange={(e) => setSquadraPen(Number(e.target.value))}>
                  {squadre.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
                </select></div>
              {modo === 'buone' ? (
                <div className="campo"><label htmlFor="ir-giorno-ba">Giorno</label>
                  <input id="ir-giorno-ba" type="date" value={giorno} onChange={(e) => setGiorno(e.target.value)} /></div>
              ) : (
                <div className="fila-pulsanti" style={{ marginBottom: 12 }}>
                  <button type="button" className={`pulsante piccolo ${segno === -1 ? 'pericolo' : 'leggero'}`} onClick={() => setSegno(-1)}>Penalità</button>
                  <button type="button" className={`pulsante piccolo ${segno === 1 ? '' : 'leggero'}`} onClick={() => setSegno(1)}>Bonus</button>
                </div>
              )}
              <div className="campo"><label htmlFor="ir-punti">Punti</label>
                <input id="ir-punti" type="number" min={1} max={1000} required value={punti} onChange={(e) => setPunti(Number(e.target.value))} /></div>
              <div className="campo"><label htmlFor="ir-motivo">Motivo</label>
                <input id="ir-motivo" required minLength={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder={modo === 'buone' ? 'Es. hanno aiutato a riordinare la palestra' : 'Es. ritardo al rientro'} /></div>
            </>
          )}
          <Messaggio tipo="errore">{errore}</Messaggio>
          <button className="pulsante pieno" disabled={invio || (modo === 'gioco' && posizioni.size === 0)}>{invio ? 'Salvataggio…' : 'Salva'}</button>
        </form>
      )}
    </>
  )
}
