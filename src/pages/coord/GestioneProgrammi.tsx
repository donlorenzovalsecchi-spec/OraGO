import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { giornoBreve, giorniSettimana, ora, settimanaCorrente } from '../../lib/date'
import type { Programma } from '../../lib/tipi'
import { Caricamento, Dialogo, Messaggio } from '../../components/Comuni'

type Bozza = Omit<Programma, 'id' | 'updated_at'> & { id?: string }

export default function GestioneProgrammi() {
  const { settimane, fasce } = useSessione()
  const [numero, setNumero] = useState(settimanaCorrente(settimane)?.numero ?? 1)
  const [fascia, setFascia] = useState<number | null>(null)
  const settimana = settimane.find((s) => s.numero === numero)
  const giorni = useMemo(() => (settimana ? giorniSettimana(settimana) : []), [settimana])
  const [giorno, setGiorno] = useState('')
  const [righe, setRighe] = useState<Programma[] | null>(null)
  const [bozza, setBozza] = useState<Bozza | null>(null)
  const [errore, setErrore] = useState('')
  const [copia, setCopia] = useState<string | null>(null)

  useEffect(() => { setGiorno(giorni[0] ?? '') }, [giorni])

  const carica = useCallback(async () => {
    let q = supabase.from('programmi').select('*').eq('settimana', numero)
    q = fascia ? q.eq('fascia_id', fascia) : q.is('fascia_id', null)
    const { data, error } = await q.order('giorno').order('ora_inizio', { nullsFirst: true })
    if (error) setErrore(messaggioErrore(error))
    setRighe((data as Programma[]) ?? [])
  }, [numero, fascia])
  useEffect(() => { carica() }, [carica])

  async function salva(e: FormEvent) {
    e.preventDefault()
    if (!bozza) return
    setErrore('')
    const { id, ...d } = bozza
    const dati = { ...d, ora_inizio: d.ora_inizio || null, ora_fine: d.ora_fine || null, luogo: d.luogo || null, note: d.note || null }
    const { error } = id ? await supabase.from('programmi').update(dati).eq('id', id) : await supabase.from('programmi').insert(dati)
    if (error) return setErrore(messaggioErrore(error))
    setBozza(null)
    carica()
  }

  async function elimina(r: Programma) {
    if (!confirm(`Eliminare "${r.attivita}"?`)) return
    const { error } = await supabase.from('programmi').delete().eq('id', r.id)
    if (error) setErrore(messaggioErrore(error))
    carica()
  }

  /** Copia tutte le attività del giorno selezionato su un altro giorno */
  async function copiaSu(dest: string) {
    const src = (righe ?? []).filter((r) => r.giorno === giorno)
    const destSett = settimane.find((s) => dest >= s.inizio && dest <= s.fine)
    if (!destSett || !src.length) return
    const { error } = await supabase.from('programmi').insert(
      src.map(({ fascia_id, ora_inizio, ora_fine, attivita, luogo, note }) => ({ settimana: destSett.numero, giorno: dest, fascia_id, ora_inizio, ora_fine, attivita, luogo, note })),
    )
    setCopia(null)
    if (error) return setErrore(messaggioErrore(error))
    carica()
  }

  const delGiorno = (righe ?? []).filter((r) => r.giorno === giorno)
  const tuttiGiorni = settimane.flatMap(giorniSettimana)

  return (
    <>
      <h1>Programmi</h1>
      <div className="fila-pulsanti">
        <div className="campo" style={{ flex: 1, minWidth: 140 }}>
          <label htmlFor="g-sett">Settimana</label>
          <select id="g-sett" value={numero} onChange={(e) => setNumero(Number(e.target.value))}>
            {settimane.map((s) => <option key={s.numero} value={s.numero}>Settimana {s.numero}</option>)}
          </select>
        </div>
        <div className="campo" style={{ flex: 1, minWidth: 160 }}>
          <label htmlFor="g-fascia">Per chi</label>
          <select id="g-fascia" value={fascia ?? ''} onChange={(e) => setFascia(e.target.value ? Number(e.target.value) : null)}>
            <option value="">Comune a tutte le fasce</option>
            {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
        </div>
      </div>
      <div className="schede-giorni" role="group" aria-label="Giorno">
        {giorni.map((g) => <button key={g} aria-pressed={g === giorno} onClick={() => setGiorno(g)}>{giornoBreve(g)}</button>)}
      </div>
      <Messaggio tipo="errore">{!bozza && errore}</Messaggio>
      <div className="scheda">
        {!righe ? <Caricamento /> : delGiorno.length === 0 ? <p className="vuoto">Nessuna attività. Aggiungi la prima.</p> : (
          <ul className="lista">
            {delGiorno.map((r) => (
              <li key={r.id} className="riga">
                <span style={{ width: 56, fontWeight: 700, color: 'var(--accento-testo)' }}>{ora(r.ora_inizio)}</span>
                <span className="cresce"><strong>{r.attivita}</strong><span className="sotto" style={{ display: 'block' }}>{[r.ora_fine && `fino alle ${ora(r.ora_fine)}`, r.luogo].filter(Boolean).join(' · ')}</span></span>
                <button className="icona-btn" aria-label={`Modifica ${r.attivita}`} onClick={() => { setErrore(''); setBozza({ ...r }) }}><Pencil size={18} /></button>
                <button className="icona-btn" aria-label={`Elimina ${r.attivita}`} onClick={() => elimina(r)}><Trash2 size={18} /></button>
              </li>
            ))}
          </ul>
        )}
        <div className="fila-pulsanti" style={{ marginTop: 8 }}>
          <button className="pulsante piccolo" disabled={!giorno} onClick={() => { setErrore(''); setBozza({ settimana: numero, fascia_id: fascia, giorno, ora_inizio: '', ora_fine: '', attivita: '', luogo: '', note: '' }) }}>
            <Plus size={18} aria-hidden /> Attività
          </button>
          {delGiorno.length > 0 && <button className="pulsante secondario piccolo" onClick={() => setCopia('')}><Copy size={18} aria-hidden /> Copia giorno</button>}
        </div>
      </div>

      {copia !== null && (
        <Dialogo titolo="Copia su un altro giorno" onChiudi={() => setCopia(null)}>
          <p>Le {delGiorno.length} attività di {giornoBreve(giorno)} vengono aggiunte al giorno scelto, per la stessa fascia.</p>
          <div className="campo">
            <label htmlFor="c-dest">Giorno</label>
            <select id="c-dest" value={copia} onChange={(e) => setCopia(e.target.value)}>
              <option value="">Scegli…</option>
              {tuttiGiorni.filter((g) => g !== giorno).map((g) => <option key={g} value={g}>{giornoBreve(g)} ({g.slice(5).split('-').reverse().join('/')})</option>)}
            </select>
          </div>
          <div className="fila-pulsanti"><button className="pulsante" disabled={!copia} onClick={() => copiaSu(copia)}>Copia</button><button className="pulsante leggero" onClick={() => setCopia(null)}>Annulla</button></div>
        </Dialogo>
      )}

      {bozza && (
        <Dialogo titolo={bozza.id ? 'Modifica attività' : 'Nuova attività'} onChiudi={() => setBozza(null)}>
          <form onSubmit={salva}>
            <Messaggio tipo="errore">{errore}</Messaggio>
            <div className="fila-pulsanti">
              <div className="campo" style={{ flex: 1 }}><label htmlFor="p-da">Dalle</label><input id="p-da" type="time" value={bozza.ora_inizio ?? ''} onChange={(e) => setBozza({ ...bozza, ora_inizio: e.target.value })} /></div>
              <div className="campo" style={{ flex: 1 }}><label htmlFor="p-a">Alle</label><input id="p-a" type="time" value={bozza.ora_fine ?? ''} onChange={(e) => setBozza({ ...bozza, ora_fine: e.target.value })} /></div>
            </div>
            <div className="campo"><label htmlFor="p-att">Attività</label><input id="p-att" required value={bozza.attivita} onChange={(e) => setBozza({ ...bozza, attivita: e.target.value })} /></div>
            <div className="campo"><label htmlFor="p-luogo">Luogo</label><input id="p-luogo" value={bozza.luogo ?? ''} onChange={(e) => setBozza({ ...bozza, luogo: e.target.value })} /></div>
            <div className="campo"><label htmlFor="p-note">Note</label><textarea id="p-note" value={bozza.note ?? ''} onChange={(e) => setBozza({ ...bozza, note: e.target.value })} /></div>
            <div className="fila-pulsanti"><button className="pulsante">Salva</button><button type="button" className="pulsante leggero" onClick={() => setBozza(null)}>Annulla</button></div>
          </form>
        </Dialogo>
      )}
    </>
  )
}
