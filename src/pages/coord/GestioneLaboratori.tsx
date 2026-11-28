import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { caricaLaboratori, giorniLab, orarioLab, type LaboratorioCompleto } from '../../lib/organizzazione'
import { messaggioErrore } from '../../lib/errori'
import { GIORNI_SETTIMANA, SEDI, type Laboratorio, type Profilo, type Sede } from '../../lib/tipi'
import { Caricamento, Dialogo, Messaggio } from '../../components/Comuni'
import SceltaPersone from '../../components/SceltaPersone'

type Bozza = Omit<Laboratorio, 'id'> & { id?: string; animatori: Set<string> }
const vuota = (): Bozza => ({ nome: '', sede: 'Luino', giorni: [1, 2, 3, 4, 5], ora_inizio: '', ora_fine: '', luogo: '', responsabile: '', materiale: '', attivo: true, animatori: new Set() })

export default function GestioneLaboratori() {
  const { fasce } = useSessione()
  const [labs, setLabs] = useState<LaboratorioCompleto[] | null>(null)
  const [persone, setPersone] = useState<Profilo[]>([])
  const [bozza, setBozza] = useState<Bozza | null>(null)
  const [errore, setErrore] = useState('')
  const [invio, setInvio] = useState(false)

  const carica = useCallback(async () => {
    try {
      const [{ laboratori }, p] = await Promise.all([caricaLaboratori(undefined, true), supabase.from('profili').select('*').eq('attivo', true).order('cognome')])
      setLabs(laboratori)
      setPersone((p.data as Profilo[]) ?? [])
    } catch (e) {
      setErrore(messaggioErrore(e))
      setLabs([])
    }
  }, [])
  useEffect(() => { carica() }, [carica])

  async function salva(e: FormEvent) {
    e.preventDefault()
    if (!bozza) return
    setInvio(true)
    setErrore('')
    const { id, animatori, ...d } = bozza
    // Solo le colonne della tabella: il laboratorio caricato ha anche campi calcolati (mio, animatori…)
    const dati = { nome: d.nome, sede: d.sede, giorni: d.giorni, attivo: d.attivo, ora_inizio: d.ora_inizio || null, ora_fine: d.ora_fine || null, luogo: d.luogo || null, responsabile: d.responsabile || null, materiale: d.materiale || null }
    try {
      let labId = id
      if (id) {
        const r = await supabase.from('laboratori').update(dati).eq('id', id)
        if (r.error) throw r.error
      } else {
        const r = await supabase.from('laboratori').insert(dati).select('id').single()
        if (r.error) throw r.error
        labId = r.data.id
      }
      const del = await supabase.from('laboratori_animatori').delete().eq('laboratorio_id', labId!)
      if (del.error) throw del.error
      if (animatori.size) {
        const ins = await supabase.from('laboratori_animatori').insert([...animatori].map((profilo_id) => ({ laboratorio_id: labId!, profilo_id })))
        if (ins.error) throw ins.error
      }
      setBozza(null)
      carica()
    } catch (err) {
      setErrore(messaggioErrore(err))
    } finally {
      setInvio(false)
    }
  }

  async function elimina(l: LaboratorioCompleto) {
    if (!confirm(`Eliminare il laboratorio "${l.nome}"?`)) return
    const { error } = await supabase.from('laboratori').delete().eq('id', l.id)
    if (error) setErrore(messaggioErrore(error))
    carica()
  }

  const cambiaGiorno = (g: number) => bozza && setBozza({ ...bozza, giorni: bozza.giorni.includes(g) ? bozza.giorni.filter((x) => x !== g) : [...bozza.giorni, g].sort() })

  if (!labs) return <Caricamento />
  return (
    <>
      <div className="riga" style={{ marginBottom: 8 }}>
        <h1 className="cresce" style={{ margin: 0 }}>Laboratori</h1>
        <button className="pulsante piccolo" onClick={() => { setErrore(''); setBozza(vuota()) }}><Plus size={18} aria-hidden /> Nuovo</button>
      </div>
      <Messaggio tipo="errore">{!bozza && errore}</Messaggio>
      {labs.length === 0 && <div className="scheda vuoto">Nessun laboratorio. Aggiungi il primo.</div>}
      {labs.map((l) => (
        <div key={l.id} className="scheda riga" style={{ opacity: l.attivo ? 1 : 0.55 }}>
          <div className="cresce">
            <strong>{l.nome}</strong>{!l.attivo && ' (nascosto)'}
            <div className="sotto">{[SEDI[l.sede], giorniLab(l.giorni), orarioLab(l), `${l.animatori.length} animatori`].filter(Boolean).join(' · ')}</div>
          </div>
          <button className="icona-btn" aria-label={`Modifica ${l.nome}`} onClick={() => { setErrore(''); setBozza({ ...l, animatori: new Set(l.animatori) }) }}><Pencil size={18} /></button>
          <button className="icona-btn" aria-label={`Elimina ${l.nome}`} onClick={() => elimina(l)}><Trash2 size={18} /></button>
        </div>
      ))}

      {bozza && (
        <Dialogo titolo={bozza.id ? 'Modifica laboratorio' : 'Nuovo laboratorio'} onChiudi={() => setBozza(null)}>
          <form onSubmit={salva}>
            <Messaggio tipo="errore">{errore}</Messaggio>
            <div className="campo"><label htmlFor="l-nome">Nome</label><input id="l-nome" required value={bozza.nome} onChange={(e) => setBozza({ ...bozza, nome: e.target.value })} /></div>
            <div className="campo">
              <label htmlFor="l-sede">Sede</label>
              <select id="l-sede" value={bozza.sede} onChange={(e) => setBozza({ ...bozza, sede: e.target.value as Sede })}>
                <option value="Luino">{SEDI.Luino}</option><option value="Creva">{SEDI.Creva}</option>
              </select>
            </div>
            <fieldset className="campo" style={{ border: 0, padding: 0 }}>
              <legend style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 6 }}>Giorni</legend>
              <div className="schede-giorni">
                {[1, 2, 3, 4, 5].map((g) => <button type="button" key={g} aria-pressed={bozza.giorni.includes(g)} onClick={() => cambiaGiorno(g)}>{GIORNI_SETTIMANA[g].slice(0, 3)}</button>)}
              </div>
            </fieldset>
            <div className="fila-pulsanti">
              <div className="campo" style={{ flex: 1 }}><label htmlFor="l-da">Dalle</label><input id="l-da" type="time" value={bozza.ora_inizio ?? ''} onChange={(e) => setBozza({ ...bozza, ora_inizio: e.target.value })} /></div>
              <div className="campo" style={{ flex: 1 }}><label htmlFor="l-a">Alle</label><input id="l-a" type="time" value={bozza.ora_fine ?? ''} onChange={(e) => setBozza({ ...bozza, ora_fine: e.target.value })} /></div>
            </div>
            <div className="campo"><label htmlFor="l-luogo">Luogo</label><input id="l-luogo" placeholder="es. Salone, aula 2" value={bozza.luogo ?? ''} onChange={(e) => setBozza({ ...bozza, luogo: e.target.value })} /></div>
            <div className="campo"><label htmlFor="l-resp">Responsabile</label><input id="l-resp" value={bozza.responsabile ?? ''} onChange={(e) => setBozza({ ...bozza, responsabile: e.target.value })} /></div>
            <div className="campo"><label htmlFor="l-mat">Materiale</label><textarea id="l-mat" value={bozza.materiale ?? ''} onChange={(e) => setBozza({ ...bozza, materiale: e.target.value })} /></div>
            <SceltaPersone persone={persone} fasce={fasce} scelte={bozza.animatori} onCambia={(s) => setBozza({ ...bozza, animatori: s })} />
            <label className="riga" style={{ marginBottom: 16, minHeight: 44 }}>
              <input type="checkbox" checked={bozza.attivo} onChange={(e) => setBozza({ ...bozza, attivo: e.target.checked })} style={{ width: 22, height: 22 }} />
              Visibile agli animatori
            </label>
            <div className="fila-pulsanti"><button className="pulsante" disabled={invio}>{invio ? 'Salvataggio…' : 'Salva'}</button><button type="button" className="pulsante leggero" onClick={() => setBozza(null)}>Annulla</button></div>
          </form>
        </Dialogo>
      )}
    </>
  )
}
