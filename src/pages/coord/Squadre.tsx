import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Download, Plus, Trash2 } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { scaricaCsv } from '../../lib/esporta'
import { riassuntoDisp } from '../../lib/iscrizione'
import type { Disponibilita, Profilo, Squadra, SquadraAnimatore } from '../../lib/tipi'
import { Caricamento, Messaggio } from '../../components/Comuni'

const COLORI = ['#DC2626', '#2563EB', '#16A34A', '#CA8A04', '#9333EA', '#EA580C', '#0891B2', '#DB2777']

/** Squadre per fascia: si creano e si assegnano gli animatori guardando la loro disponibilità */
export default function Squadre() {
  const { fasce, settimane, fasceOrarie, profilo: io } = useSessione()
  const [fascia, setFascia] = useState(String(io?.fascia_id ?? fasce[0]?.id ?? ''))
  const [squadre, setSquadre] = useState<Squadra[] | null>(null)
  const [assegnati, setAssegnati] = useState<SquadraAnimatore[]>([])
  const [animatori, setAnimatori] = useState<Profilo[]>([])
  const [disp, setDisp] = useState<Disponibilita[]>([])
  const [nome, setNome] = useState('')
  const [errore, setErrore] = useState('')

  const carica = useCallback(async () => {
    const [s, a, p, d] = await Promise.all([
      supabase.from('squadre').select('*').order('ordine').order('nome'),
      supabase.from('squadre_animatori').select('*'),
      supabase.from('profili').select('*').eq('attivo', true).eq('tipo', 'animatore').order('cognome'),
      supabase.from('disponibilita').select('profilo_id, settimana, fascia_oraria_id').limit(10000),
    ])
    const err = s.error ?? a.error ?? p.error ?? d.error
    if (err) setErrore(messaggioErrore(err))
    setSquadre((s.data as Squadra[]) ?? [])
    setAssegnati((a.data as SquadraAnimatore[]) ?? [])
    setAnimatori((p.data as Profilo[]) ?? [])
    setDisp((d.data as Disponibilita[]) ?? [])
  }, [])
  useEffect(() => { carica() }, [carica])

  const diFascia = useMemo(() => (squadre ?? []).filter((s) => String(s.fascia_id) === fascia), [squadre, fascia])
  const persone = animatori.filter((p) => String(p.fascia_id) === fascia)
  const squadraDi = (id: string) => assegnati.find((a) => a.profilo_id === id)?.squadra_id

  async function esegui(p: PromiseLike<{ error: unknown }>) {
    setErrore('')
    const { error } = await p
    if (error) setErrore(messaggioErrore(error))
    await carica()
  }

  function aggiungi(e: FormEvent) {
    e.preventDefault()
    if (!nome.trim() || !fascia) return
    esegui(supabase.from('squadre').insert({ nome: nome.trim(), fascia_id: Number(fascia), colore: COLORI[diFascia.length % COLORI.length], ordine: diFascia.length + 1 }))
    setNome('')
  }

  async function assegna(profiloId: string, valore: string) {
    setErrore('')
    const del = await supabase.from('squadre_animatori').delete().eq('profilo_id', profiloId)
    if (del.error) { setErrore(messaggioErrore(del.error)); return }
    if (valore) await esegui(supabase.from('squadre_animatori').insert({ squadra_id: Number(valore), profilo_id: profiloId }))
    else await carica()
  }

  function esporta() {
    const righe = persone.map((p) => [diFascia.find((s) => s.id === squadraDi(p.id))?.nome ?? 'Senza squadra', p.cognome, p.nome,
      riassuntoDisp(disp.filter((d) => d.profilo_id === p.id), settimane, fasceOrarie)])
      .sort((a, b) => String(a[0]).localeCompare(String(b[0])))
    scaricaCsv(`squadre-${fasce.find((f) => String(f.id) === fascia)?.nome ?? ''}.csv`, [['Squadra', 'Cognome', 'Nome', 'Disponibilità'], ...righe])
  }

  if (!squadre) return <Caricamento />
  return (
    <>
      <h1>Squadre</h1>
      <p className="sotto">Ogni fascia parte con Gialli, Rossi, Verdi e Blu. In classifica le squadre con lo stesso nome sommano i punti di tutte le fasce: se rinomini una squadra, fallo in tutte le fasce. Accanto a ogni animatore c'è la disponibilità data all'iscrizione, con le iniziali delle fasce orarie.</p>
      <Messaggio tipo="errore">{errore}</Messaggio>
      <div className="campo">
        <label htmlFor="sq-fascia">Fascia</label>
        <select id="sq-fascia" value={fascia} onChange={(e) => setFascia(e.target.value)}>
          {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
        </select>
      </div>

      <section className="scheda">
        <h2>Squadre della fascia</h2>
        {diFascia.length === 0 && (
          <button type="button" className="pulsante secondario pieno" style={{ marginBottom: 8 }} onClick={() => esegui(supabase.rpc('ripristina_squadre_predefinite'))}>
            Crea Gialli, Rossi, Verdi e Blu
          </button>
        )}
        <ul className="lista">
          {diFascia.map((s) => (
            <li key={s.id} className="riga">
              <input type="color" aria-label={`Colore ${s.nome}`} value={s.colore} onChange={(e) => esegui(supabase.from('squadre').update({ colore: e.target.value }).eq('id', s.id))} style={{ width: 40, height: 40, border: 0, background: 'none' }} />
              <input aria-label={`Nome ${s.nome}`} defaultValue={s.nome} className="cresce" style={{ minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }}
                onBlur={(e) => e.target.value.trim() && e.target.value !== s.nome && esegui(supabase.from('squadre').update({ nome: e.target.value.trim() }).eq('id', s.id))} />
              <span className="sotto">{assegnati.filter((a) => a.squadra_id === s.id).length} anim.</span>
              <button className="icona-btn" aria-label={`Elimina ${s.nome}`} onClick={() => window.confirm(`Eliminare la squadra ${s.nome}? Si perdono anche i suoi punteggi.`) && esegui(supabase.from('squadre').delete().eq('id', s.id))}><Trash2 size={18} /></button>
            </li>
          ))}
        </ul>
        <form className="fila-pulsanti" style={{ marginTop: 8 }} onSubmit={aggiungi}>
          <input aria-label="Nome nuova squadra" placeholder="Nome della squadra" value={nome} onChange={(e) => setNome(e.target.value)} style={{ flex: 1, minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }} />
          <button className="pulsante piccolo"><Plus size={18} aria-hidden /> Aggiungi</button>
        </form>
      </section>

      <section className="scheda">
        <h2>Animatori ({persone.length})</h2>
        <button className="pulsante secondario piccolo" onClick={esporta}><Download size={18} aria-hidden /> Esporta CSV</button>
        <ul className="lista">
          {persone.map((p) => {
            const sq = diFascia.find((s) => s.id === squadraDi(p.id))
            return (
              <li key={p.id} className="riga" style={{ flexWrap: 'wrap' }}>
                <span className="cresce" style={{ minWidth: 160 }}>
                  <strong>{p.cognome} {p.nome}</strong>
                  <span className="sotto" style={{ display: 'block', fontFamily: 'ui-monospace, monospace', fontSize: '0.78rem' }}>{riassuntoDisp(disp.filter((d) => d.profilo_id === p.id), settimane, fasceOrarie)}</span>
                </span>
                <select aria-label={`Squadra di ${p.nome} ${p.cognome}`} value={sq?.id ?? ''} onChange={(e) => assegna(p.id, e.target.value)}
                  style={{ minHeight: 44, borderRadius: 10, border: `2px solid ${sq?.colore ?? 'var(--bordo)'}`, padding: '0 10px', background: 'var(--superficie)' }}>
                  <option value="">Senza squadra</option>
                  {diFascia.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
                </select>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
