import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import type { Ambito, Profilo } from '../../lib/tipi'
import { Caricamento, Dialogo, Messaggio } from '../../components/Comuni'

interface Contatto { id?: string; ambito_id: number; nome: string; ruolo: string | null; telefono: string | null; profilo_id: string | null; ordine: number }

export default function GestioneRubrica() {
  const [ambiti, setAmbiti] = useState<Ambito[] | null>(null)
  const [contatti, setContatti] = useState<Contatto[]>([])
  const [profili, setProfili] = useState<Profilo[]>([])
  const [errore, setErrore] = useState('')
  const [ambitoEdit, setAmbitoEdit] = useState<Partial<Ambito> | null>(null)
  const [contattoEdit, setContattoEdit] = useState<Contatto | null>(null)

  const carica = useCallback(async () => {
    const [a, c, p] = await Promise.all([
      supabase.from('ambiti_rubrica').select('*').order('ordine'),
      supabase.from('rubrica').select('*').order('ordine').order('nome'),
      supabase.from('profili').select('*').eq('attivo', true).order('cognome'),
    ])
    const e = a.error ?? c.error ?? p.error
    if (e) setErrore(messaggioErrore(e))
    setAmbiti((a.data as Ambito[]) ?? [])
    setContatti((c.data as Contatto[]) ?? [])
    setProfili((p.data as Profilo[]) ?? [])
  }, [])
  useEffect(() => { carica() }, [carica])

  async function esegui(p: PromiseLike<{ error: unknown }>) {
    setErrore('')
    const { error } = await p
    if (error) setErrore(messaggioErrore(error))
    await carica()
    return !error
  }

  async function sposta(i: number, d: -1 | 1) {
    if (!ambiti) return
    const a = ambiti[i], b = ambiti[i + d]
    if (!b) return
    await esegui(supabase.from('ambiti_rubrica').update({ ordine: b.ordine }).eq('id', a.id))
    await esegui(supabase.from('ambiti_rubrica').update({ ordine: a.ordine }).eq('id', b.id))
  }

  async function salvaAmbito(e: FormEvent) {
    e.preventDefault()
    if (!ambitoEdit?.nome) return
    const ok = ambitoEdit.id
      ? await esegui(supabase.from('ambiti_rubrica').update({ nome: ambitoEdit.nome, attivo: ambitoEdit.attivo }).eq('id', ambitoEdit.id))
      : await esegui(supabase.from('ambiti_rubrica').insert({ nome: ambitoEdit.nome, ordine: Math.max(0, ...(ambiti ?? []).map((x) => x.ordine)) + 1 }))
    if (ok) setAmbitoEdit(null)
  }

  async function salvaContatto(e: FormEvent) {
    e.preventDefault()
    if (!contattoEdit) return
    const { id, ...dati } = contattoEdit
    const ok = id ? await esegui(supabase.from('rubrica').update(dati).eq('id', id)) : await esegui(supabase.from('rubrica').insert(dati))
    if (ok) setContattoEdit(null)
  }

  if (!ambiti) return <Caricamento />

  return (
    <>
      <div className="riga" style={{ marginBottom: 8 }}>
        <h1 className="cresce" style={{ margin: 0 }}>Rubrica</h1>
        <button className="pulsante piccolo" onClick={() => setAmbitoEdit({ nome: '', attivo: true })}><Plus size={18} aria-hidden /> Ambito</button>
      </div>
      <p className="sotto">Solo i responsabili, con il loro consenso. Una persona può stare in più ambiti.</p>
      <Messaggio tipo="errore">{!ambitoEdit && !contattoEdit && errore}</Messaggio>

      {ambiti.map((a, i) => (
        <section key={a.id} className="scheda" style={{ opacity: a.attivo ? 1 : 0.55 }}>
          <div className="riga">
            <h2 className="cresce" style={{ margin: 0 }}>{a.nome}{!a.attivo && ' (nascosto)'}</h2>
            <button className="icona-btn" aria-label={`Sposta su ${a.nome}`} disabled={i === 0} onClick={() => sposta(i, -1)}><ArrowUp size={18} /></button>
            <button className="icona-btn" aria-label={`Sposta giù ${a.nome}`} disabled={i === ambiti.length - 1} onClick={() => sposta(i, 1)}><ArrowDown size={18} /></button>
            <button className="icona-btn" aria-label={`Modifica ${a.nome}`} onClick={() => setAmbitoEdit({ ...a })}><Pencil size={18} /></button>
          </div>
          <ul className="lista">
            {contatti.filter((c) => c.ambito_id === a.id).map((c) => (
              <li key={c.id} className="riga">
                <span className="cresce"><strong>{c.nome}</strong><span className="sotto" style={{ display: 'block' }}>{[c.ruolo, c.telefono].filter(Boolean).join(' · ')}</span></span>
                <button className="icona-btn" aria-label={`Modifica ${c.nome}`} onClick={() => setContattoEdit({ ...c })}><Pencil size={18} /></button>
                <button className="icona-btn" aria-label={`Elimina ${c.nome}`} onClick={() => confirm(`Togliere ${c.nome} da ${a.nome}?`) && esegui(supabase.from('rubrica').delete().eq('id', c.id!))}><Trash2 size={18} /></button>
              </li>
            ))}
          </ul>
          <button className="pulsante leggero piccolo" onClick={() => setContattoEdit({ ambito_id: a.id, nome: '', ruolo: '', telefono: '', profilo_id: null, ordine: contatti.filter((c) => c.ambito_id === a.id).length + 1 })}>
            <Plus size={18} aria-hidden /> Aggiungi contatto
          </button>
        </section>
      ))}

      {ambitoEdit && (
        <Dialogo titolo={ambitoEdit.id ? 'Modifica ambito' : 'Nuovo ambito'} onChiudi={() => setAmbitoEdit(null)}>
          <form onSubmit={salvaAmbito}>
            <Messaggio tipo="errore">{errore}</Messaggio>
            <div className="campo"><label htmlFor="a-nome">Nome</label><input id="a-nome" required value={ambitoEdit.nome ?? ''} onChange={(e) => setAmbitoEdit({ ...ambitoEdit, nome: e.target.value })} /></div>
            {ambitoEdit.id && (
              <label className="riga" style={{ marginBottom: 16, minHeight: 44 }}>
                <input type="checkbox" checked={ambitoEdit.attivo} onChange={(e) => setAmbitoEdit({ ...ambitoEdit, attivo: e.target.checked })} style={{ width: 22, height: 22 }} />
                Visibile in rubrica
              </label>
            )}
            <div className="fila-pulsanti"><button className="pulsante">Salva</button><button type="button" className="pulsante leggero" onClick={() => setAmbitoEdit(null)}>Annulla</button></div>
          </form>
        </Dialogo>
      )}

      {contattoEdit && (
        <Dialogo titolo={contattoEdit.id ? 'Modifica contatto' : 'Nuovo contatto'} onChiudi={() => setContattoEdit(null)}>
          <form onSubmit={salvaContatto}>
            <Messaggio tipo="errore">{errore}</Messaggio>
            <div className="campo">
              <label htmlFor="c-profilo">Persona dell'elenco (per la foto)</label>
              <select id="c-profilo" value={contattoEdit.profilo_id ?? ''} onChange={(e) => {
                const p = profili.find((x) => x.id === e.target.value)
                setContattoEdit({ ...contattoEdit, profilo_id: p?.id ?? null, nome: p && !contattoEdit.nome ? `${p.nome} ${p.cognome}` : contattoEdit.nome, telefono: p && !contattoEdit.telefono ? p.telefono : contattoEdit.telefono })
              }}>
                <option value="">Nessuna (contatto esterno)</option>
                {profili.map((p) => <option key={p.id} value={p.id}>{p.cognome} {p.nome}</option>)}
              </select>
            </div>
            <div className="campo"><label htmlFor="c-nome">Nome da mostrare</label><input id="c-nome" required value={contattoEdit.nome} onChange={(e) => setContattoEdit({ ...contattoEdit, nome: e.target.value })} /></div>
            <div className="campo"><label htmlFor="c-ruolo">Ruolo</label><input id="c-ruolo" placeholder="es. Responsabile cucina" value={contattoEdit.ruolo ?? ''} onChange={(e) => setContattoEdit({ ...contattoEdit, ruolo: e.target.value })} /></div>
            <div className="campo"><label htmlFor="c-tel">Telefono</label><input id="c-tel" type="tel" value={contattoEdit.telefono ?? ''} onChange={(e) => setContattoEdit({ ...contattoEdit, telefono: e.target.value })} /></div>
            <div className="campo">
              <label htmlFor="c-ambito">Ambito</label>
              <select id="c-ambito" value={contattoEdit.ambito_id} onChange={(e) => setContattoEdit({ ...contattoEdit, ambito_id: Number(e.target.value) })}>
                {ambiti.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
              </select>
            </div>
            <div className="campo"><label htmlFor="c-ordine">Ordine</label><input id="c-ordine" type="number" min={0} value={contattoEdit.ordine} onChange={(e) => setContattoEdit({ ...contattoEdit, ordine: Number(e.target.value) })} /></div>
            <div className="fila-pulsanti"><button className="pulsante">Salva</button><button type="button" className="pulsante leggero" onClick={() => setContattoEdit(null)}>Annulla</button></div>
          </form>
        </Dialogo>
      )}
    </>
  )
}
