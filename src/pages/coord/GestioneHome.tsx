import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Lock, Pin, Trash2 } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { dataIt } from '../../lib/esporta'
import { RUOLI_DESTINATARI, type ContenutoHome, type RuoloDestinatario, type Squadra } from '../../lib/tipi'
import { Caricamento, Messaggio } from '../../components/Comuni'
import NumeroEmergenza from '../../components/NumeroEmergenza'

const vuoto = { titolo: '', testo: '', link: '', fascia: '', squadra: '', ruoli: [] as RuoloDestinatario[], dal: '', al: '', avvisa: true }

/** Coordinatore: contenuti fissati in cima alla pagina Oggi, con i destinatari scelti */
export default function GestioneHome() {
  const { fasce } = useSessione()
  const [voci, setVoci] = useState<ContenutoHome[] | null>(null)
  const [squadre, setSquadre] = useState<Squadra[]>([])
  const [nuovo, setNuovo] = useState(vuoto)
  const [errore, setErrore] = useState('')
  const [esito, setEsito] = useState('')

  const carica = useCallback(async () => {
    const [c, s] = await Promise.all([
      supabase.from('contenuti_home').select('*').order('ordine').order('created_at', { ascending: false }),
      supabase.from('squadre').select('*').order('ordine'),
    ])
    if (c.error) setErrore(messaggioErrore(c.error))
    setVoci((c.data as ContenutoHome[]) ?? [])
    setSquadre((s.data as Squadra[]) ?? [])
  }, [])
  useEffect(() => { carica() }, [carica])

  function ruolo(r: RuoloDestinatario, si: boolean) {
    setNuovo({ ...nuovo, ruoli: si ? [...nuovo.ruoli, r] : nuovo.ruoli.filter((x) => x !== r) })
  }

  async function aggiungi(e: FormEvent) {
    e.preventDefault()
    setErrore('')
    setEsito('')
    const link = nuovo.link.trim()
    const { data, error } = await supabase.from('contenuti_home').insert({
      titolo: nuovo.titolo.trim(), testo: nuovo.testo.trim() || null,
      link: link ? (link.startsWith('http') || link.startsWith('/') ? link : `/${link}`) : null,
      ruoli: nuovo.ruoli.length === RUOLI_DESTINATARI.length ? [] : nuovo.ruoli,
      fascia_id: nuovo.fascia ? Number(nuovo.fascia) : null, squadra_id: nuovo.squadra ? Number(nuovo.squadra) : null,
      dal: nuovo.dal || null, al: nuovo.al || null,
    }).select('id').single()
    if (error) { setErrore(messaggioErrore(error)); return }
    const avvisa = nuovo.avvisa
    setNuovo(vuoto)
    carica()
    if (avvisa && data) {
      const r = await supabase.functions.invoke('notifiche', { body: { azione: 'nota_home', contenuto_id: data.id } })
      if (r.error || r.data?.errore) setErrore(`Nota fissata, ma la notifica non è partita: ${r.data?.errore ?? messaggioErrore(r.error)}`)
      else setEsito(`Nota fissata e notifica inviata: ${r.data.persone} destinatari, arrivata su ${r.data.dispositivi} dispositivi.`)
    }
  }

  async function elimina(id: string) {
    const { error } = await supabase.from('contenuti_home').delete().eq('id', id)
    if (error) setErrore(messaggioErrore(error))
    carica()
  }

  const perChi = (v: ContenutoHome) => [
    v.ruoli?.length ? v.ruoli.map((r) => RUOLI_DESTINATARI.find((x) => x.id === r)?.nome).join(', ') : 'Tutti',
    fasce.find((f) => f.id === v.fascia_id)?.nome,
    v.squadra_id ? `squadra ${squadre.find((s) => s.id === v.squadra_id)?.nome ?? ''}` : null,
  ].filter(Boolean).join(' · ')
  const riservato = (v: ContenutoHome) => (v.ruoli?.length ?? 0) > 0 || !!v.fascia_id || !!v.squadra_id

  if (!voci) return <Caricamento />
  return (
    <>
      <h1>Note in home</h1>
      <NumeroEmergenza />
      <p className="sotto">Le note compaiono in cima alla pagina Oggi solo alle persone che scegli. Chi non è tra i destinatari non le riceve nemmeno sul telefono.</p>
      <Messaggio tipo="errore">{errore}</Messaggio>
      <Messaggio tipo="ok">{esito}</Messaggio>
      <form className="scheda" onSubmit={aggiungi}>
        <h2><Pin size={22} aria-hidden /> Nuova nota</h2>
        <div className="campo"><label htmlFor="gh-titolo">Titolo *</label>
          <input id="gh-titolo" required maxLength={100} value={nuovo.titolo} onChange={(e) => setNuovo({ ...nuovo, titolo: e.target.value })} /></div>
        <div className="campo"><label htmlFor="gh-testo">Testo</label>
          <textarea id="gh-testo" rows={3} maxLength={1000} value={nuovo.testo} onChange={(e) => setNuovo({ ...nuovo, testo: e.target.value })} /></div>
        <div className="campo"><label htmlFor="gh-link">Link (facoltativo)</label>
          <input id="gh-link" placeholder="Es. /info/programmi oppure https://…" value={nuovo.link} onChange={(e) => setNuovo({ ...nuovo, link: e.target.value })} /></div>
        <fieldset className="campo" style={{ border: 0, padding: 0 }}>
          <legend style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 6 }}>Chi la vede</legend>
          <div className="fila-pulsanti">
            {RUOLI_DESTINATARI.map((r) => (
              <label key={r.id} className="riga" style={{ minHeight: 44, gap: 8 }}>
                <input type="checkbox" checked={nuovo.ruoli.includes(r.id)} onChange={(e) => ruolo(r.id, e.target.checked)} style={{ width: 22, height: 22 }} /> {r.nome}
              </label>
            ))}
          </div>
          <span className="sotto">Nessuna casella = tutti.</span>
        </fieldset>
        <div className="fila-pulsanti">
          <div className="campo" style={{ flex: 1, minWidth: 140 }}><label htmlFor="gh-fascia">Fascia</label>
            <select id="gh-fascia" value={nuovo.fascia} onChange={(e) => setNuovo({ ...nuovo, fascia: e.target.value, squadra: '' })}>
              <option value="">Tutte</option>{fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
            </select></div>
          <div className="campo" style={{ flex: 1, minWidth: 140 }}><label htmlFor="gh-squadra">Squadra</label>
            <select id="gh-squadra" value={nuovo.squadra} disabled={!nuovo.fascia} onChange={(e) => setNuovo({ ...nuovo, squadra: e.target.value })}>
              <option value="">Tutte</option>{squadre.filter((s) => String(s.fascia_id) === nuovo.fascia).map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
            </select></div>
        </div>
        <div className="fila-pulsanti">
          <div className="campo" style={{ flex: 1, minWidth: 130 }}><label htmlFor="gh-dal">Dal</label>
            <input id="gh-dal" type="date" value={nuovo.dal} onChange={(e) => setNuovo({ ...nuovo, dal: e.target.value })} /></div>
          <div className="campo" style={{ flex: 1, minWidth: 130 }}><label htmlFor="gh-al">Al</label>
            <input id="gh-al" type="date" value={nuovo.al} onChange={(e) => setNuovo({ ...nuovo, al: e.target.value })} /></div>
        </div>
        <label className="riga" style={{ minHeight: 44, gap: 8 }}>
          <input type="checkbox" checked={nuovo.avvisa} onChange={(e) => setNuovo({ ...nuovo, avvisa: e.target.checked })} style={{ width: 22, height: 22 }} />
          Avvisa i destinatari con una notifica push
        </label>
        <p className="sotto" style={{ marginTop: 0 }}>Per le note riservate (a un ruolo, una fascia o una squadra) la notifica non mostra il titolo, perché compare anche a schermo bloccato.</p>
        <button className="pulsante">Fissa in home</button>
      </form>
      <ul className="lista scheda" style={{ padding: '4px var(--spazio)' }}>
        {voci.length === 0 && <li className="vuoto">Nessuna nota fissata.</li>}
        {voci.map((v) => (
          <li key={v.id} className="riga">
            <span className="cresce" style={{ flex: 1 }}>
              <strong>{riservato(v) && <Lock size={14} aria-label="Riservata" style={{ verticalAlign: '-1px', marginRight: 4 }} />}{v.titolo}</strong>
              <span className="sotto" style={{ display: 'block' }}>
                {perChi(v)}{(v.dal || v.al) && ` · ${v.dal ? `dal ${dataIt(v.dal)} ` : ''}${v.al ? `al ${dataIt(v.al)}` : ''}`}
              </span>
            </span>
            <button className="icona-btn" aria-label={`Togli ${v.titolo}`} onClick={() => elimina(v.id)}><Trash2 size={18} /></button>
          </li>
        ))}
      </ul>
    </>
  )
}
