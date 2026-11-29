import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { caricaGiochi, caricaListeGiochi, caricaSlot } from '../../lib/giochi'
import { caricaNomi, nomeCompleto } from '../../lib/nomi'
import { dataEstesa, giorniSettimana, oggiISO, ora, settimanaDi } from '../../lib/date'
import { messaggioErrore } from '../../lib/errori'
import type { Campo, Gioco, Profilo, SlotGioco, TipoGioco } from '../../lib/tipi'
import { BadgeFascia, Caricamento, Messaggio } from '../../components/Comuni'
import SchedaGioco from '../../components/SchedaGioco'

const stileInput = { minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }

/** Coordinatore: spazi per i giochi, approvazione delle proposte, tipi di gioco e segnapunti */
export default function GestioneGiochi() {
  const { fasce, settimane } = useSessione()
  const [slot, setSlot] = useState<SlotGioco[] | null>(null)
  const [giochi, setGiochi] = useState<Gioco[]>([])
  const [campi, setCampi] = useState<Campo[]>([])
  const [tipi, setTipi] = useState<TipoGioco[]>([])
  const [nomi, setNomi] = useState<Map<string, string>>(new Map())
  const [profili, setProfili] = useState<Profilo[]>([])
  const [segnapunti, setSegnapunti] = useState<string[]>([])
  const [note, setNote] = useState<Record<string, string>>({})
  const [errore, setErrore] = useState('')
  const [nuovo, setNuovo] = useState({ giorno: settimane[0]?.inizio ?? oggiISO(), inizio: '10:00', fine: '11:00', fascia: '', tipo: '', note: '', ripeti: false })
  const [nuovoSegna, setNuovoSegna] = useState('')

  const carica = useCallback(async () => {
    try {
      const [{ campi, tipi }, s, p, sp] = await Promise.all([
        caricaListeGiochi(),
        caricaSlot({ dal: oggiISO() }),
        supabase.from('profili').select('*').eq('attivo', true).order('cognome'),
        supabase.from('segnapunti').select('profilo_id'),
      ])
      const g = await caricaGiochi(s.map((x) => x.id))
      const ids = g.flatMap((x) => [x.proponente_id, x.spiegatore_id]).filter((x): x is string => !!x)
      const n = await caricaNomi(ids)
      setCampi(campi); setTipi(tipi); setSlot(s); setGiochi(g)
      setNomi(new Map([...n].map(([k, v]) => [k, nomeCompleto(v)])))
      setProfili((p.data as Profilo[]) ?? [])
      setSegnapunti(((sp.data as { profilo_id: string }[]) ?? []).map((x) => x.profilo_id))
    } catch (e) {
      setErrore(messaggioErrore(e))
    }
  }, [])
  useEffect(() => { carica() }, [carica])

  async function esegui(p: PromiseLike<{ error: unknown }>) {
    setErrore('')
    const { error } = await p
    if (error) setErrore(messaggioErrore(error))
    await carica()
  }

  function aggiungiSlot(e: FormEvent) {
    e.preventDefault()
    const sett = settimanaDi(settimane, nuovo.giorno)
    const giorni = nuovo.ripeti && sett ? giorniSettimana(sett).filter((g) => g >= nuovo.giorno) : [nuovo.giorno]
    esegui(supabase.from('slot_giochi').insert(giorni.map((giorno) => ({
      giorno, ora_inizio: nuovo.inizio, ora_fine: nuovo.fine, fascia_id: nuovo.fascia ? Number(nuovo.fascia) : null,
      tipo_gioco_id: nuovo.tipo ? Number(nuovo.tipo) : null, note: nuovo.note.trim() || null,
    }))))
  }

  const daApprovare = giochi.filter((g) => g.stato === 'proposto')
  const perGiorno = useMemo(() => {
    const m = new Map<string, SlotGioco[]>()
    for (const s of slot ?? []) m.set(s.giorno, [...(m.get(s.giorno) ?? []), s])
    return [...m.entries()]
  }, [slot])
  const slotDi = (g: Gioco) => slot?.find((s) => s.id === g.slot_id)

  if (!slot) return <Caricamento />
  return (
    <>
      <h1>Giochi</h1>
      <Messaggio tipo="errore">{errore}</Messaggio>

      <section className="scheda">
        <h2>Da approvare ({daApprovare.length})</h2>
        {daApprovare.length === 0 && <p className="vuoto">Nessuna proposta in attesa.</p>}
        {daApprovare.map((g) => {
          const s = slotDi(g)
          return (
            <div key={g.id} style={{ borderTop: '1px solid var(--bordo)', paddingTop: 8, marginTop: 8 }}>
              {s && <p className="sotto" style={{ margin: 0, textTransform: 'capitalize' }}>{dataEstesa(s.giorno)} · {ora(g.ora_inizio ?? s.ora_inizio)}–{ora(g.ora_fine ?? s.ora_fine)} · proposto da {nomi.get(g.proponente_id ?? '') ?? '—'}</p>}
              <BadgeFascia fascia={fasce.find((f) => f.id === g.fascia_id)} />
              <SchedaGioco gioco={g} tipi={tipi} campi={campi} nomi={nomi} />
              <input aria-label="Nota per chi ha proposto" placeholder="Nota (facoltativa) per chi l'ha proposto" value={note[g.id] ?? ''} onChange={(e) => setNote({ ...note, [g.id]: e.target.value })} style={{ ...stileInput, width: '100%', marginBottom: 8 }} />
              <div className="fila-pulsanti">
                <button className="pulsante piccolo" onClick={() => esegui(supabase.from('giochi').update({ stato: 'approvato', nota_coordinatore: note[g.id]?.trim() || null }).eq('id', g.id))}><Check size={16} aria-hidden /> Approva</button>
                <button className="pulsante leggero piccolo" onClick={() => esegui(supabase.from('giochi').update({ stato: 'rifiutato', nota_coordinatore: note[g.id]?.trim() || null }).eq('id', g.id))}><X size={16} aria-hidden /> Non approvare</button>
                <Link className="pulsante leggero piccolo" to={`/info/giochi/modifica/${g.id}`}><Pencil size={16} aria-hidden /> Modifica</Link>
              </div>
            </div>
          )
        })}
      </section>

      <section className="scheda">
        <h2>Spazi per i giochi</h2>
        <p className="sotto">Gli animatori propongono i giochi in questi spazi. Senza fascia valgono per tutte.</p>
        <form onSubmit={aggiungiSlot}>
          <div className="fila-pulsanti">
            <div className="campo" style={{ flex: '1 1 140px' }}><label htmlFor="sl-giorno">Giorno</label>
              <input id="sl-giorno" type="date" required value={nuovo.giorno} onChange={(e) => setNuovo({ ...nuovo, giorno: e.target.value })} /></div>
            <div className="campo" style={{ flex: '1 1 90px' }}><label htmlFor="sl-ini">Dalle</label>
              <input id="sl-ini" type="time" required value={nuovo.inizio} onChange={(e) => setNuovo({ ...nuovo, inizio: e.target.value })} /></div>
            <div className="campo" style={{ flex: '1 1 90px' }}><label htmlFor="sl-fine">Alle</label>
              <input id="sl-fine" type="time" required value={nuovo.fine} onChange={(e) => setNuovo({ ...nuovo, fine: e.target.value })} /></div>
          </div>
          <div className="fila-pulsanti">
            <div className="campo" style={{ flex: '1 1 140px' }}><label htmlFor="sl-fascia">Fascia</label>
              <select id="sl-fascia" value={nuovo.fascia} onChange={(e) => setNuovo({ ...nuovo, fascia: e.target.value })}>
                <option value="">Tutte</option>{fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
              </select></div>
            <div className="campo" style={{ flex: '1 1 140px' }}><label htmlFor="sl-tipo">Tipo suggerito</label>
              <select id="sl-tipo" value={nuovo.tipo} onChange={(e) => setNuovo({ ...nuovo, tipo: e.target.value })}>
                <option value="">Qualsiasi</option>{tipi.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select></div>
          </div>
          <div className="campo"><label htmlFor="sl-note">Note</label>
            <input id="sl-note" value={nuovo.note} onChange={(e) => setNuovo({ ...nuovo, note: e.target.value })} placeholder="Es. gioco a squadre in cortile" /></div>
          <label className="riga" style={{ marginBottom: 12, minHeight: 44 }}>
            <input type="checkbox" checked={nuovo.ripeti} onChange={(e) => setNuovo({ ...nuovo, ripeti: e.target.checked })} style={{ width: 22, height: 22 }} />
            Ripeti negli altri giorni della stessa settimana
          </label>
          <button className="pulsante piccolo"><Plus size={16} aria-hidden /> Aggiungi spazio</button>
        </form>
        {perGiorno.map(([giorno, lista]) => (
          <div key={giorno} style={{ marginTop: 14 }}>
            <p style={{ fontWeight: 700, margin: '0 0 4px', textTransform: 'capitalize' }}>{dataEstesa(giorno)}</p>
            <ul className="lista">
              {lista.map((s) => {
                const g = giochi.filter((x) => x.slot_id === s.id)
                return (
                  <li key={s.id} className="riga">
                    <span className="slot-ora">{ora(s.ora_inizio)}–{ora(s.ora_fine)}</span>
                    <span className="cresce" style={{ flex: 1 }}>
                      {fasce.find((f) => f.id === s.fascia_id)?.nome ?? 'Tutte le fasce'}{s.tipo_gioco_id ? ` · ${tipi.find((t) => t.id === s.tipo_gioco_id)?.nome}` : ''}
                      <span className="sotto" style={{ display: 'block' }}>{g.filter((x) => x.stato === 'approvato').map((x) => x.nome).join(', ') || 'Nessun gioco approvato'}</span>
                    </span>
                    <button className="icona-btn" aria-label="Elimina spazio" onClick={() => window.confirm(g.length ? 'Eliminando lo spazio si cancellano anche i giochi proposti. Continuare?' : 'Eliminare questo spazio?') && esegui(supabase.from('slot_giochi').delete().eq('id', s.id))}><Trash2 size={18} /></button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
        <p className="sotto" style={{ marginTop: 12 }}>I campi da gioco si gestiscono in Area coordinatore › Liste.</p>
      </section>

      <section className="scheda">
        <h2>Tipi di gioco e punti</h2>
        <p className="sotto">Punti dal 1º posto in giù, separati da virgola. Oltre l'ultimo posto indicato: 0 punti.</p>
        <ul className="lista">
          {tipi.map((t) => (
            <li key={t.id} className="riga">
              <strong style={{ width: 90 }}>{t.nome}</strong>
              <input aria-label={`Punti ${t.nome}`} defaultValue={t.punti.join(', ')} style={{ ...stileInput, flex: 1 }}
                onBlur={(e) => {
                  const punti = e.target.value.split(/[,\s]+/).filter(Boolean).map(Number)
                  if (punti.length && punti.every((n) => Number.isInteger(n)) && punti.join() !== t.punti.join()) esegui(supabase.from('tipi_gioco').update({ punti }).eq('id', t.id))
                }} />
            </li>
          ))}
        </ul>
      </section>

      <section className="scheda">
        <h2>Chi può inserire i punteggi</h2>
        <p className="sotto">Oltre ai coordinatori. Tutti vedono la classifica.</p>
        <ul className="lista">
          {segnapunti.map((id) => {
            const p = profili.find((x) => x.id === id)
            return (
              <li key={id} className="riga">
                <span className="cresce" style={{ flex: 1 }}>{p ? `${p.cognome} ${p.nome}` : '—'}</span>
                <button className="pulsante leggero piccolo" onClick={() => esegui(supabase.from('segnapunti').delete().eq('profilo_id', id))}>Togli</button>
              </li>
            )
          })}
        </ul>
        <form className="fila-pulsanti" style={{ marginTop: 8 }} onSubmit={(e) => { e.preventDefault(); if (nuovoSegna) { esegui(supabase.from('segnapunti').insert({ profilo_id: nuovoSegna })); setNuovoSegna('') } }}>
          <select aria-label="Animatore da autorizzare" value={nuovoSegna} onChange={(e) => setNuovoSegna(e.target.value)} style={{ ...stileInput, flex: 1 }}>
            <option value="">Scegli un animatore…</option>
            {profili.filter((p) => !segnapunti.includes(p.id) && p.ruolo !== 'coordinatore').map((p) => <option key={p.id} value={p.id}>{p.cognome} {p.nome}</option>)}
          </select>
          <button className="pulsante piccolo" disabled={!nuovoSegna}><Plus size={16} aria-hidden /> Autorizza</button>
        </form>
      </section>
    </>
  )
}
