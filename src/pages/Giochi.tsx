import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Dices, Pencil, Plus, Trash2 } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { supabase } from '../lib/supabase'
import { animatoriFascia, caricaGiochi, caricaListeGiochi, caricaSlot } from '../lib/giochi'
import { dataEstesa, oggiISO, ora } from '../lib/date'
import { messaggioErrore } from '../lib/errori'
import type { Campo, Gioco, SlotGioco, TipoGioco } from '../lib/tipi'
import { BadgeFascia, Caricamento, Messaggio } from '../components/Comuni'
import SchedaGioco from '../components/SchedaGioco'

/** Giochi: gli slot previsti dal coordinatore, i giochi approvati e le proposte */
export default function Giochi() {
  const [query] = useSearchParams()
  const archivio = query.get('archivio')
  const { profilo, fasce } = useSessione()
  const [fascia, setFascia] = useState(profilo?.fascia_id ?? fasce[0]?.id ?? 0)
  const [slot, setSlot] = useState<SlotGioco[] | null>(null)
  const [giochi, setGiochi] = useState<Gioco[]>([])
  const [campi, setCampi] = useState<Campo[]>([])
  const [tipi, setTipi] = useState<TipoGioco[]>([])
  const [nomi, setNomi] = useState<Map<string, string>>(new Map())
  const [errore, setErrore] = useState('')
  const [versione, setVersione] = useState(0)

  useEffect(() => {
    caricaListeGiochi().then(({ campi, tipi }) => { setCampi(campi); setTipi(tipi) }).catch((e) => setErrore(messaggioErrore(e)))
  }, [])

  useEffect(() => {
    if (!fascia) return
    let vivo = true
    caricaSlot({ dal: oggiISO(), fasciaId: fascia })
      .then(async (s) => {
        const g = await caricaGiochi(s.map((x) => x.id))
        const a = await animatoriFascia(fascia)
        if (!vivo) return
        setSlot(s)
        setGiochi(g.filter((x) => x.fascia_id === fascia))
        setNomi(new Map(a.map((x) => [x.id, `${x.nome} ${x.cognome}`])))
      })
      .catch((e) => vivo && setErrore(messaggioErrore(e)))
    return () => { vivo = false }
  }, [fascia, versione])

  const perGiorno = useMemo(() => {
    const m = new Map<string, SlotGioco[]>()
    for (const s of slot ?? []) m.set(s.giorno, [...(m.get(s.giorno) ?? []), s])
    return [...m.entries()]
  }, [slot])

  async function ritira(g: Gioco) {
    if (!window.confirm(`Ritirare la proposta "${g.nome}"?`)) return
    const { error } = await supabase.from('giochi').delete().eq('id', g.id)
    if (error) setErrore(messaggioErrore(error))
    setVersione((v) => v + 1)
  }

  const miei = giochi.filter((g) => g.proponente_id === profilo?.id && g.stato !== 'approvato')

  return (
    <>
      <h1>Giochi</h1>
      <p className="sotto">Proponi un gioco in uno degli spazi previsti dal coordinatore. Dopo l'approvazione compare nel programma.</p>
      {archivio
        ? <div className="avviso info">Scegli lo spazio in cui proporre il gioco preso dall'archivio, poi premi «Proponi un gioco».</div>
        : <Link to="/info/archivio-giochi" className="pulsante leggero piccolo" style={{ marginBottom: 12 }}>Cerca idee nell'archivio giochi</Link>}
      {(!profilo?.fascia_id || profilo.ruolo === 'coordinatore') && (
        <div className="campo">
          <label htmlFor="gi-fascia">Fascia</label>
          <select id="gi-fascia" value={fascia} onChange={(e) => { setSlot(null); setFascia(Number(e.target.value)) }}>
            {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
        </div>
      )}
      <Messaggio tipo="errore">{errore}</Messaggio>

      {miei.length > 0 && (
        <section className="scheda">
          <h2>Le mie proposte</h2>
          {miei.map((g) => {
            const s = slot?.find((x) => x.id === g.slot_id)
            return (
              <div key={g.id}>
                {s && <p className="sotto" style={{ margin: '8px 0 0', textTransform: 'capitalize' }}>{dataEstesa(s.giorno)} · {ora(g.ora_inizio ?? s.ora_inizio)}–{ora(g.ora_fine ?? s.ora_fine)}</p>}
                <SchedaGioco gioco={g} tipi={tipi} campi={campi} nomi={nomi} mostraStato />
                {g.stato === 'proposto' && (
                  <div className="fila-pulsanti" style={{ marginBottom: 8 }}>
                    <Link className="pulsante leggero piccolo" to={`/info/giochi/modifica/${g.id}`}><Pencil size={16} aria-hidden /> Modifica</Link>
                    <button className="pulsante leggero piccolo" onClick={() => ritira(g)}><Trash2 size={16} aria-hidden /> Ritira</button>
                  </div>
                )}
              </div>
            )
          })}
        </section>
      )}

      {!slot ? <Caricamento /> : perGiorno.length === 0 ? (
        <p className="vuoto">Il coordinatore non ha ancora previsto spazi per i giochi.</p>
      ) : perGiorno.map(([giorno, lista]) => (
        <section key={giorno} className="scheda">
          <h2 style={{ textTransform: 'capitalize' }}><Dices size={22} aria-hidden /> {dataEstesa(giorno)}</h2>
          {lista.map((s) => {
            const approvati = giochi.filter((g) => g.slot_id === s.id && g.stato === 'approvato')
            const inAttesa = giochi.filter((g) => g.slot_id === s.id && g.stato === 'proposto').length
            return (
              <div key={s.id} style={{ borderTop: '1px solid var(--bordo)', paddingTop: 10, marginTop: 10 }}>
                <div className="riga" style={{ flexWrap: 'wrap' }}>
                  <span className="slot-ora">{ora(s.ora_inizio)}–{ora(s.ora_fine)}</span>
                  {s.tipo_gioco_id && <span className="badge neutro">{tipi.find((t) => t.id === s.tipo_gioco_id)?.nome}</span>}
                  {!s.fascia_id && <BadgeFascia fascia={null} />}
                </div>
                {s.note && <p className="sotto" style={{ margin: '4px 0' }}>{s.note}</p>}
                {approvati.map((g) => <SchedaGioco key={g.id} gioco={g} tipi={tipi} campi={campi} nomi={nomi} />)}
                {inAttesa > 0 && <p className="sotto" style={{ margin: '4px 0' }}>{inAttesa} {inAttesa === 1 ? 'proposta' : 'proposte'} in attesa di approvazione</p>}
                <Link className="pulsante secondario piccolo" style={{ marginTop: 6 }} to={`/info/giochi/proponi/${s.id}?fascia=${fascia}${archivio ? `&archivio=${archivio}` : ''}`}><Plus size={16} aria-hidden /> Proponi un gioco</Link>
              </div>
            )
          })}
        </section>
      ))}
    </>
  )
}
