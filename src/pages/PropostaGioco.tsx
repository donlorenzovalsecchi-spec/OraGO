import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BookOpen, Plus, Trash2 } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { supabase } from '../lib/supabase'
import { animatoriFascia, animatoriNecessari, campiLiberi, caricaListeGiochi } from '../lib/giochi'
import { dataEstesa, ora } from '../lib/date'
import { messaggioErrore } from '../lib/errori'
import type { Campo, Compito, Gioco, SlotGioco, TipoGioco } from '../lib/tipi'
import { Caricamento, Messaggio } from '../components/Comuni'
import SceltaDaArchivio from '../components/SceltaDaArchivio'
import { daArchivio, type Voce } from '../lib/archivi'

interface Bozza {
  nome: string; fascia_id: number; tipo_gioco_id: number; campo_id: number | null; ora_inizio: string; ora_fine: string; regole: string; vittoria: string
  spiegatore_id: string | null; compiti: Compito[]; materiale: string
}

/** Proposta (o modifica) di un gioco in uno slot */
export default function PropostaGioco() {
  const { slotId, giocoId } = useParams()
  const [query] = useSearchParams()
  const navigate = useNavigate()
  const { profilo, fasce } = useSessione()
  const [slot, setSlot] = useState<SlotGioco | null>(null)
  const [gioco, setGioco] = useState<Gioco | null>(null)
  const [bozza, setBozza] = useState<Bozza | null>(null)
  const [campi, setCampi] = useState<Campo[]>([])
  const [tipi, setTipi] = useState<TipoGioco[]>([])
  const [liberi, setLiberi] = useState<Set<number>>(new Set())
  const [animatori, setAnimatori] = useState<{ id: string; nome: string; cognome: string }[]>([])
  const [nSquadre, setNSquadre] = useState(0)
  const [errore, setErrore] = useState('')
  const [invio, setInvio] = useState(false)
  const [sceltaArchivio, setSceltaArchivio] = useState(false)
  const [importato, setImportato] = useState('')

  // Carica slot, eventuale gioco da modificare e liste
  useEffect(() => {
    (async () => {
      try {
        const { campi, tipi } = await caricaListeGiochi()
        setCampi(campi.filter((c) => c.attivo))
        setTipi(tipi)
        let g: Gioco | null = null
        if (giocoId) {
          const r = await supabase.from('giochi').select('*').eq('id', giocoId).single()
          if (r.error) throw r.error
          g = r.data as Gioco
          setGioco(g)
        }
        const sid = g?.slot_id ?? slotId
        const s = await supabase.from('slot_giochi').select('*').eq('id', sid!).single()
        if (s.error) throw s.error
        const sl = s.data as SlotGioco
        setSlot(sl)
        const fascia = g?.fascia_id ?? sl.fascia_id ?? (Number(query.get('fascia')) || profilo?.fascia_id || fasce[0]?.id)
        setBozza(g ? { ...g, ora_inizio: (g.ora_inizio ?? sl.ora_inizio).slice(0, 5), ora_fine: (g.ora_fine ?? sl.ora_fine).slice(0, 5), materiale: g.materiale ?? '' } : {
          nome: '', fascia_id: fascia, tipo_gioco_id: sl.tipo_gioco_id ?? tipi[0]?.id, campo_id: null,
          ora_inizio: sl.ora_inizio.slice(0, 5), ora_fine: sl.ora_fine.slice(0, 5), regole: '', vittoria: '',
          spiegatore_id: profilo?.id ?? null, compiti: [], materiale: '',
        })
        // Arrivo dall'archivio giochi: compila nome, regole, vittoria e materiale
        const idArchivio = !g && query.get('archivio')
        if (idArchivio) {
          const { data } = await supabase.from('archivio_giochi').select('*').eq('id', idArchivio).maybeSingle()
          if (data) { setBozza((b) => (b ? { ...b, ...daArchivio(data as Voce) } : b)); setImportato(String((data as Voce).nome)) }
        }
      } catch (e) {
        setErrore(messaggioErrore(e))
      }
    })()
  }, [slotId, giocoId, query, profilo, fasce])

  // Animatori e squadre della fascia scelta
  const fasciaScelta = bozza?.fascia_id
  useEffect(() => {
    if (!fasciaScelta) return
    animatoriFascia(fasciaScelta).then(setAnimatori).catch(() => setAnimatori([]))
    supabase.from('squadre').select('id', { count: 'exact', head: true }).eq('fascia_id', fasciaScelta).eq('attiva', true)
      .then(({ count }) => setNSquadre(count ?? 0))
  }, [fasciaScelta])

  // Campi dell'oratorio della fascia scelta e quali sono liberi nell'orario scelto
  const sedeFascia = fasce.find((f) => f.id === fasciaScelta)?.sede
  const campiSede = campi.filter((c) => c.sede === sedeFascia)
  const oraDa = bozza?.ora_inizio
  const oraA = bozza?.ora_fine
  useEffect(() => {
    if (!slot || !fasciaScelta || !oraDa || !oraA || oraA <= oraDa) return
    let attuale = true
    campiLiberi(campi.filter((c) => c.sede === sedeFascia), { slotId: slot.id, fasciaId: fasciaScelta, inizio: oraDa, fine: oraA, escludi: gioco?.id })
      .then((l) => attuale && setLiberi(l)).catch(() => {})
    return () => { attuale = false }
  }, [slot, fasciaScelta, oraDa, oraA, campi, sedeFascia, gioco])

  if (errore && !bozza) return <Messaggio tipo="errore">{errore}</Messaggio>
  if (!bozza || !slot) return <Caricamento />

  const set = <K extends keyof Bozza>(k: K, v: Bozza[K]) => setBozza({ ...bozza, [k]: v })
  const setCompito = (i: number, c: Partial<Compito>) => set('compiti', bozza.compiti.map((x, j) => (j === i ? { ...x, ...c } : x)))
  const totale = animatoriNecessari(bozza.compiti, nSquadre)

  async function salva(e: FormEvent) {
    e.preventDefault()
    if (!bozza || !slot) return
    if (bozza.ora_fine <= bozza.ora_inizio) { setErrore('L\'orario di fine deve essere dopo quello di inizio.'); return }
    setInvio(true)
    setErrore('')
    // Orario uguale a tutto lo slot: si salva vuoto, così segue eventuali modifiche dello slot
    const tuttoSlot = bozza.ora_inizio === slot.ora_inizio.slice(0, 5) && bozza.ora_fine === slot.ora_fine.slice(0, 5)
    const dati = {
      nome: bozza.nome.trim(), fascia_id: bozza.fascia_id, tipo_gioco_id: bozza.tipo_gioco_id, campo_id: bozza.campo_id,
      ora_inizio: tuttoSlot ? null : bozza.ora_inizio, ora_fine: tuttoSlot ? null : bozza.ora_fine,
      regole: bozza.regole.trim(), vittoria: bozza.vittoria.trim(), spiegatore_id: bozza.spiegatore_id,
      compiti: bozza.compiti.filter((c) => c.compito.trim()).map((c) => ({ ...c, compito: c.compito.trim(), quanti: Math.max(1, c.quanti) })),
      materiale: bozza.materiale.trim() || null,
    }
    const r = gioco
      ? await supabase.from('giochi').update(dati).eq('id', gioco.id)
      : await supabase.from('giochi').insert({ ...dati, slot_id: slot.id })
    setInvio(false)
    if (r.error) { setErrore(messaggioErrore(r.error)); return }
    navigate(-1)
  }

  return (
    <>
      <h1>{gioco ? 'Modifica il gioco' : 'Proponi un gioco'}</h1>
      <p className="sotto" style={{ textTransform: 'capitalize' }}>{dataEstesa(slot.giorno)} · {ora(slot.ora_inizio)}–{ora(slot.ora_fine)}</p>
      {!gioco && (
        <button type="button" className="pulsante secondario pieno" style={{ marginBottom: 12 }} onClick={() => setSceltaArchivio(true)}>
          <BookOpen size={20} aria-hidden /> Prendi un gioco dall'archivio
        </button>
      )}
      {importato && <Messaggio tipo="ok">Ho copiato «{importato}» dall'archivio: adatta regole e materiale al tuo gruppo.</Messaggio>}
      {sceltaArchivio && (
        <SceltaDaArchivio onChiudi={() => setSceltaArchivio(false)} onScegli={(v) => {
          setBozza({ ...bozza, ...daArchivio(v) }); setImportato(String(v.nome)); setSceltaArchivio(false)
        }} />
      )}
      <form onSubmit={salva} className="scheda">
        <div className="campo"><label htmlFor="pg-nome">Nome del gioco *</label>
          <input id="pg-nome" required minLength={2} maxLength={120} value={bozza.nome} onChange={(e) => set('nome', e.target.value)} /></div>
        <div className="campo"><label htmlFor="pg-fascia">Fascia d'età *</label>
          <select id="pg-fascia" value={bozza.fascia_id} disabled={!!slot.fascia_id} onChange={(e) => setBozza({ ...bozza, fascia_id: Number(e.target.value), spiegatore_id: null, campo_id: null })}>
            {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select></div>
        <div className="campo"><label htmlFor="pg-tipo">Tipo di gioco *</label>
          <select id="pg-tipo" value={bozza.tipo_gioco_id} onChange={(e) => set('tipo_gioco_id', Number(e.target.value))}>
            {tipi.map((t) => <option key={t.id} value={t.id}>{t.nome} ({t.punti.join(', ')} punti)</option>)}
          </select></div>
        <div className="riga" style={{ gap: 12 }}>
          <div className="campo" style={{ flex: 1 }}><label htmlFor="pg-da">Dalle</label>
            <input id="pg-da" type="time" required min={slot.ora_inizio.slice(0, 5)} max={slot.ora_fine.slice(0, 5)} value={bozza.ora_inizio} onChange={(e) => set('ora_inizio', e.target.value)} /></div>
          <div className="campo" style={{ flex: 1 }}><label htmlFor="pg-a">Alle</label>
            <input id="pg-a" type="time" required min={slot.ora_inizio.slice(0, 5)} max={slot.ora_fine.slice(0, 5)} value={bozza.ora_fine} onChange={(e) => set('ora_fine', e.target.value)} /></div>
        </div>
        <div className="campo"><label htmlFor="pg-campo">Campo di gioco{sedeFascia ? ` (oratorio di ${sedeFascia})` : ''}</label>
          <select id="pg-campo" value={bozza.campo_id ?? ''} onChange={(e) => set('campo_id', e.target.value ? Number(e.target.value) : null)}>
            <option value="">Da decidere</option>
            {campiSede.map((c) => <option key={c.id} value={c.id} disabled={!liberi.has(c.id) && c.id !== bozza.campo_id}>{c.nome}{liberi.has(c.id) ? '' : ' (occupato da un\'altra fascia)'}</option>)}
          </select>
          <span className="sotto">Puoi usare anche solo una parte dello spazio: un campo occupato da un'altra fascia si libera quando finisce il suo gioco.</span>
          {campiSede.length === 0 && <span className="sotto">Il coordinatore non ha ancora inserito i campi di {sedeFascia ?? 'questo oratorio'}.</span>}</div>
        <div className="campo"><label htmlFor="pg-regole">Regole *</label>
          <textarea id="pg-regole" required minLength={5} rows={5} value={bozza.regole} onChange={(e) => set('regole', e.target.value)} /></div>
        <div className="campo"><label htmlFor="pg-vittoria">Criteri di vittoria *</label>
          <textarea id="pg-vittoria" required minLength={3} rows={2} value={bozza.vittoria} onChange={(e) => set('vittoria', e.target.value)} /></div>
        <div className="campo"><label htmlFor="pg-spiega">Chi spiega il gioco</label>
          <select id="pg-spiega" value={bozza.spiegatore_id ?? ''} onChange={(e) => set('spiegatore_id', e.target.value || null)}>
            <option value="">Da decidere</option>
            {animatori.map((a) => <option key={a.id} value={a.id}>{a.cognome} {a.nome}</option>)}
          </select></div>

        <fieldset className="campo" style={{ border: 0, padding: 0, margin: '0 0 14px' }}>
          <legend style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 6 }}>Compiti degli altri animatori</legend>
          <p className="sotto" style={{ margin: '0 0 8px' }}>Indica i ruoli che servono: "per squadra" si moltiplica per il numero di squadre del giorno ({nSquadre || 'non ancora definite'}).</p>
          {bozza.compiti.map((c, i) => (
            <div key={i} className="fila-pulsanti" style={{ marginBottom: 8, alignItems: 'center' }}>
              <input aria-label="Compito" placeholder="Es. Arbitro, custode bandiera" value={c.compito} onChange={(e) => setCompito(i, { compito: e.target.value })} style={{ flex: '2 1 160px', minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }} />
              <input aria-label="Quanti" type="number" min={1} max={20} value={c.quanti} onChange={(e) => setCompito(i, { quanti: Number(e.target.value) || 1 })} style={{ width: 64, minHeight: 44, padding: '8px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }} />
              <select aria-label="Per" value={c.per} onChange={(e) => setCompito(i, { per: e.target.value as Compito['per'] })} style={{ minHeight: 44, borderRadius: 10, border: '1.5px solid var(--bordo)', padding: '0 8px', background: 'var(--superficie)' }}>
                <option value="squadra">per squadra</option><option value="gioco">in tutto</option>
              </select>
              <button type="button" className="icona-btn" aria-label="Togli compito" onClick={() => set('compiti', bozza.compiti.filter((_, j) => j !== i))}><Trash2 size={18} /></button>
            </div>
          ))}
          <button type="button" className="pulsante leggero piccolo" onClick={() => set('compiti', [...bozza.compiti, { compito: '', quanti: 1, per: 'squadra' }])}><Plus size={16} aria-hidden /> Aggiungi un compito</button>
          {bozza.compiti.length > 0 && <p style={{ margin: '8px 0 0' }}>Servono circa <strong>{totale + (bozza.spiegatore_id ? 1 : 0)} animatori</strong>{nSquadre ? '' : ' (calcolati con 1 squadra)'}.</p>}
        </fieldset>

        <div className="campo"><label htmlFor="pg-mat">Materiale necessario</label>
          <p className="sotto" id="pg-mat-aiuto" style={{ marginTop: 0 }}>Una voce per riga: diventerà una lista da spuntare.</p>
          <textarea id="pg-mat" rows={4} aria-describedby="pg-mat-aiuto" value={bozza.materiale} onChange={(e) => set('materiale', e.target.value)} /></div>
        <Messaggio tipo="errore">{errore}</Messaggio>
        <button className="pulsante pieno" disabled={invio}>{invio ? 'Invio…' : gioco ? 'Salva' : 'Invia la proposta'}</button>
      </form>
    </>
  )
}
