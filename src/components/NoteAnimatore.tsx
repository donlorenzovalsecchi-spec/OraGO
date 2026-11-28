import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Lock, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { caricaNomi, nomeCompleto } from '../lib/nomi'
import { dataOra } from '../lib/date'
import { messaggioErrore } from '../lib/errori'
import type { NomeProfilo } from '../lib/tipi'
import { Messaggio } from './Comuni'

interface Nota { id: string; profilo_id: string; autore_id: string | null; testo: string; created_at: string }

/** Note riservate dei coordinatori su un animatore (l'animatore non le vede) */
export default function NoteAnimatore({ profiloId }: { profiloId: string }) {
  const [note, setNote] = useState<Nota[]>([])
  const [autori, setAutori] = useState<Map<string, NomeProfilo>>(new Map())
  const [testo, setTesto] = useState('')
  const [errore, setErrore] = useState('')

  const carica = useCallback(async () => {
    const { data, error } = await supabase.from('note_animatori').select('*').eq('profilo_id', profiloId).order('created_at', { ascending: false })
    if (error) setErrore(messaggioErrore(error))
    const n = (data as Nota[]) ?? []
    setNote(n)
    setAutori(await caricaNomi(n.map((x) => x.autore_id).filter((x): x is string => !!x)))
  }, [profiloId])
  useEffect(() => { carica() }, [carica])

  async function aggiungi(e: FormEvent) {
    e.preventDefault()
    if (!testo.trim()) return
    const { error } = await supabase.from('note_animatori').insert({ profilo_id: profiloId, testo: testo.trim() })
    if (error) { setErrore(messaggioErrore(error)); return }
    setTesto('')
    carica()
  }

  async function elimina(id: string) {
    if (!window.confirm('Eliminare questa nota?')) return
    const { error } = await supabase.from('note_animatori').delete().eq('id', id)
    if (error) setErrore(messaggioErrore(error))
    carica()
  }

  return (
    <div style={{ marginTop: 12 }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '1rem' }}><Lock size={16} aria-hidden /> Note dei coordinatori</h3>
      <p className="sotto" style={{ marginTop: 0 }}>Le vedono solo i coordinatori. Servono per la verifica personale a fine esperienza.</p>
      <Messaggio tipo="errore">{errore}</Messaggio>
      <form onSubmit={aggiungi}>
        <textarea aria-label="Nuova nota" rows={3} value={testo} onChange={(e) => setTesto(e.target.value)} maxLength={4000}
          style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }} />
        <button className="pulsante secondario piccolo" disabled={!testo.trim()} style={{ marginTop: 6 }}>Aggiungi nota</button>
      </form>
      <ul className="lista">
        {note.map((n) => (
          <li key={n.id} className="riga" style={{ alignItems: 'flex-start' }}>
            <span className="cresce" style={{ flex: 1 }}>
              <span style={{ whiteSpace: 'pre-wrap' }}>{n.testo}</span>
              <span className="sotto" style={{ display: 'block' }}>{dataOra(n.created_at)} · {n.autore_id ? nomeCompleto(autori.get(n.autore_id)) : '—'}</span>
            </span>
            <button className="icona-btn" aria-label="Elimina nota" onClick={() => elimina(n.id)}><Trash2 size={18} /></button>
          </li>
        ))}
      </ul>
    </div>
  )
}
