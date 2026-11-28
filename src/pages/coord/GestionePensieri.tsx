import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { dataEstesa, oggiISO } from '../../lib/date'
import { Caricamento, Messaggio } from '../../components/Comuni'

export interface Pensiero { giorno: string; titolo: string | null; testo: string }
const vuoto = (giorno = oggiISO()) => ({ giorno, titolo: '', testo: '' })

/** Coordinatore: preghiera o pensiero del giorno, mostrato a tutti nella pagina Oggi */
export default function GestionePensieri() {
  const [voci, setVoci] = useState<Pensiero[] | null>(null)
  const [bozza, setBozza] = useState(vuoto())
  const [modifica, setModifica] = useState(false)
  const [errore, setErrore] = useState('')
  const [esito, setEsito] = useState('')

  const carica = useCallback(async () => {
    const { data, error } = await supabase.from('pensieri_giorno').select('giorno, titolo, testo').order('giorno')
    if (error) setErrore(messaggioErrore(error))
    setVoci((data as Pensiero[]) ?? [])
  }, [])
  useEffect(() => { carica() }, [carica])

  const esiste = voci?.some((v) => v.giorno === bozza.giorno)
  async function salva(e: FormEvent) {
    e.preventDefault()
    setErrore(''); setEsito('')
    const { error } = await supabase.from('pensieri_giorno').upsert({ giorno: bozza.giorno, titolo: bozza.titolo.trim() || null, testo: bozza.testo.trim() } as never)
    if (error) return setErrore(messaggioErrore(error))
    setEsito(`Pensiero di ${dataEstesa(bozza.giorno)} salvato.`)
    // Propone il giorno dopo, per inserirli uno di seguito all'altro
    const d = new Date(`${bozza.giorno}T12:00:00`); d.setDate(d.getDate() + 1)
    setBozza(vuoto(oggiISO(d))); setModifica(false)
    carica()
  }
  async function elimina(giorno: string) {
    const { error } = await supabase.from('pensieri_giorno').delete().eq('giorno', giorno)
    if (error) return setErrore(messaggioErrore(error))
    carica()
  }
  function apri(v: Pensiero) {
    setBozza({ giorno: v.giorno, titolo: v.titolo ?? '', testo: v.testo }); setModifica(true); setEsito('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const oggi = oggiISO()
  return (
    <>
      <h1>Pensiero del giorno</h1>
      <p className="sotto">Una preghiera o un pensiero breve: compare a tutti in cima alla pagina Oggi, solo nel giorno scelto.</p>
      <form className="scheda" onSubmit={salva}>
        <div className="campo"><label htmlFor="pd-giorno">Giorno</label>
          <input id="pd-giorno" type="date" required value={bozza.giorno} onChange={(e) => setBozza({ ...bozza, giorno: e.target.value })} />
          {esiste && !modifica && <p className="sotto">Per questo giorno c'è già un pensiero: salvando lo sostituisci.</p>}</div>
        <div className="campo"><label htmlFor="pd-titolo">Titolo (facoltativo)</label>
          <input id="pd-titolo" maxLength={120} value={bozza.titolo} onChange={(e) => setBozza({ ...bozza, titolo: e.target.value })} placeholder="Es. Preghiera del mattino" /></div>
        <div className="campo"><label htmlFor="pd-testo">Testo</label>
          <textarea id="pd-testo" rows={6} required minLength={3} maxLength={2000} value={bozza.testo} onChange={(e) => setBozza({ ...bozza, testo: e.target.value })} /></div>
        <Messaggio tipo="errore">{errore}</Messaggio>
        <Messaggio tipo="ok">{esito}</Messaggio>
        <div className="fila-pulsanti">
          <button className="pulsante">{modifica ? 'Salva le modifiche' : 'Salva'}</button>
          {modifica && <button type="button" className="pulsante leggero" onClick={() => { setBozza(vuoto()); setModifica(false) }}>Annulla</button>}
        </div>
      </form>

      <h2>Pensieri inseriti</h2>
      {!voci ? <Caricamento /> : voci.length === 0 ? <p className="sotto">Nessun pensiero ancora.</p> : (
        <ul className="lista scheda">
          {voci.map((v) => (
            <li key={v.giorno} className="riga" style={{ justifyContent: 'space-between', alignItems: 'flex-start', opacity: v.giorno < oggi ? 0.6 : 1 }}>
              <span style={{ minWidth: 0 }}>
                <span className="sotto" style={{ display: 'block', textTransform: 'capitalize' }}>{dataEstesa(v.giorno)}{v.giorno === oggi ? ' · oggi' : ''}</span>
                <strong>{v.titolo || v.testo.slice(0, 60) + (v.testo.length > 60 ? '…' : '')}</strong>
              </span>
              <span className="fila-pulsanti" style={{ flex: 'none' }}>
                <button className="icona-btn" aria-label={`Modifica il pensiero di ${dataEstesa(v.giorno)}`} onClick={() => apri(v)}><Pencil size={18} /></button>
                <button className="icona-btn" aria-label={`Elimina il pensiero di ${dataEstesa(v.giorno)}`} onClick={() => elimina(v.giorno)}><Trash2 size={18} /></button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
