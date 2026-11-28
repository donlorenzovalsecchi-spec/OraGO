import { useCallback, useEffect, useMemo, useState } from 'react'
import { Download, Pencil, Plus, Trash2 } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { media } from '../../lib/verifiche'
import { scaricaCsv } from '../../lib/esporta'
import { scadenzaTesto } from '../../lib/date'
import type { Domanda, Profilo, Questionario, Risposta } from '../../lib/tipi'
import { Caricamento, Dialogo, Messaggio } from '../../components/Comuni'

export default function GestioneVerifiche() {
  const { fasce, settimane, profilo: io } = useSessione()
  const [questionari, setQuestionari] = useState<Questionario[]>([])
  const [scelto, setScelto] = useState('')
  const [risposte, setRisposte] = useState<Risposta[] | null>(null)
  const [persone, setPersone] = useState<Profilo[]>([])
  const [attese, setAttese] = useState<Set<string>>(new Set())
  const [anticipi, setAnticipi] = useState<string[]>([])
  const [fascia, setFascia] = useState(io?.fascia_id ? String(io.fascia_id) : '')
  const [tipo, setTipo] = useState('')
  const [modifica, setModifica] = useState<{ domande: Domanda[]; tutte: boolean } | null>(null)
  const [errore, setErrore] = useState('')
  const [nuovoAnticipo, setNuovoAnticipo] = useState('')

  useEffect(() => {
    Promise.all([
      supabase.from('questionari').select('*').order('tipo', { ascending: false }).order('settimana'),
      supabase.from('profili').select('*').eq('attivo', true).order('cognome'),
    ]).then(([q, p]) => {
      const qs = (q.data as Questionario[]) ?? []
      setQuestionari(qs)
      setPersone((p.data as Profilo[]) ?? [])
      const adesso = new Date().toISOString()
      const corrente = qs.find((x) => x.tipo === 'settimanale' && x.apertura && x.apertura <= adesso && x.chiusura >= adesso)
        ?? qs.filter((x) => x.tipo === 'settimanale' && x.apertura && x.apertura <= adesso).pop() ?? qs[0]
      setScelto(corrente?.id ?? '')
    })
  }, [])

  const q = questionari.find((x) => x.id === scelto)

  const carica = useCallback(async () => {
    if (!q) return
    setRisposte(null)
    const r = await supabase.from('risposte').select('*').eq('questionario_id', q.id)
    if (r.error) setErrore(messaggioErrore(r.error))
    setRisposte((r.data as Risposta[]) ?? [])
    // Chi deve compilarla: chi ha presenze nella settimana (o in tutto l'oratorio per la finale)
    const s = settimane.find((x) => x.numero === q.settimana)
    let pq = supabase.from('presenze').select('profilo_id')
    if (s) pq = pq.gte('giorno', s.inizio).lte('giorno', s.fine)
    const pr = await pq
    setAttese(new Set(((pr.data as { profilo_id: string }[]) ?? []).map((x) => x.profilo_id)))
    if (q.tipo === 'finale') {
      const a = await supabase.from('verifica_finale_anticipi').select('profilo_id')
      setAnticipi(((a.data as { profilo_id: string }[]) ?? []).map((x) => x.profilo_id))
    }
  }, [q, settimane])
  useEffect(() => { carica() }, [carica])

  const filtroPersona = useCallback((p?: Profilo) => !!p && (!fascia || String(p.fascia_id) === fascia) && (!tipo || p.tipo === tipo), [fascia, tipo])
  const perId = useMemo(() => new Map(persone.map((p) => [p.id, p])), [persone])
  const filtrate = (risposte ?? []).filter((r) => filtroPersona(perId.get(r.profilo_id)))
  const mancanti = persone.filter((p) => filtroPersona(p) && (attese.has(p.id) || anticipi.includes(p.id)) && !(risposte ?? []).some((r) => r.profilo_id === p.id))
  const nome = (id: string) => { const p = perId.get(id); return p ? `${p.nome} ${p.cognome}` : '—' }

  function esporta() {
    if (!q) return
    const intest = ['Cognome', 'Nome', 'Tipo', 'Fascia']
    q.domande.forEach((d) => { if (d.tipo === 'voto') intest.push(`${d.testo} (voto)`, `${d.testo} (commento)`); else intest.push(d.testo) })
    const righe = filtrate.map((r) => {
      const p = perId.get(r.profilo_id)
      const riga: (string | number | undefined | null)[] = [p?.cognome, p?.nome, p?.tipo, fasce.find((f) => f.id === p?.fascia_id)?.nome]
      q.domande.forEach((d) => { const v = r.risposte[d.id]; if (d.tipo === 'voto') riga.push(v?.voto, v?.commento); else riga.push(d.tipo === 'scelta' ? v?.scelta : v?.testo) })
      return riga
    })
    scaricaCsv(`${q.titolo.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`, [intest, ...righe])
  }

  async function salvaDomande() {
    if (!modifica || !q) return
    const pulite = modifica.domande.filter((d) => d.testo.trim()).map((d) => ({ ...d, testo: d.testo.trim() }))
    let r
    if (modifica.tutte && q.tipo === 'settimanale') r = await supabase.from('questionari').update({ domande: pulite }).eq('tipo', 'settimanale')
    else r = await supabase.from('questionari').update({ domande: pulite }).eq('id', q.id)
    if (r.error) return setErrore(messaggioErrore(r.error))
    setQuestionari((qs) => qs.map((x) => (x.id === q.id || (modifica.tutte && x.tipo === 'settimanale' && q.tipo === 'settimanale') ? { ...x, domande: pulite } : x)))
    setModifica(null)
  }

  async function anticipa(id: string, si: boolean) {
    const r = si ? await supabase.from('verifica_finale_anticipi').insert({ profilo_id: id }) : await supabase.from('verifica_finale_anticipi').delete().eq('profilo_id', id)
    if (r.error) return setErrore(messaggioErrore(r.error))
    setNuovoAnticipo('')
    carica()
  }

  if (!q) return <Caricamento />
  return (
    <>
      <h1>Verifiche</h1>
      <div className="campo">
        <label htmlFor="gv-q">Verifica</label>
        <select id="gv-q" value={scelto} onChange={(e) => setScelto(e.target.value)}>
          {questionari.map((x) => <option key={x.id} value={x.id}>{x.titolo}</option>)}
        </select>
      </div>
      <p className="sotto">{q.apertura ? `Aperta da ${scadenzaTesto(q.apertura)} a ` : 'Per ciascuno si apre dal suo ultimo giorno di presenza; chiude '}{scadenzaTesto(q.chiusura)}.</p>
      <div className="fila-pulsanti">
        <div className="campo" style={{ flex: 1, minWidth: 140 }}>
          <label htmlFor="gv-f">Fascia</label>
          <select id="gv-f" value={fascia} onChange={(e) => setFascia(e.target.value)}>
            <option value="">Tutte</option>{fasce.map((f) => <option key={f.id} value={f.id}>{f.nome} ({f.sede})</option>)}
          </select>
        </div>
        <div className="campo" style={{ flex: 1, minWidth: 120 }}>
          <label htmlFor="gv-t">Chi</label>
          <select id="gv-t" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Tutti</option><option value="animatore">Animatori</option><option value="volontario">Volontari</option>
          </select>
        </div>
      </div>
      <div className="fila-pulsanti" style={{ marginBottom: 12 }}>
        <button className="pulsante secondario piccolo" onClick={esporta} disabled={!filtrate.length}><Download size={18} aria-hidden /> CSV</button>
        <button className="pulsante leggero piccolo" onClick={() => setModifica({ domande: q.domande.map((d) => ({ ...d })), tutte: q.tipo === 'settimanale' })}><Pencil size={18} aria-hidden /> Domande</button>
      </div>
      <Messaggio tipo="errore">{!modifica && errore}</Messaggio>

      {!risposte ? <Caricamento /> : (
        <>
          <section className="scheda">
            <h2>{filtrate.length} compilate · {mancanti.length} mancanti</h2>
            {mancanti.length > 0 && <p className="sotto">Mancano: {mancanti.map((p) => `${p.cognome} ${p.nome}`).join(', ')}</p>}
          </section>
          {q.domande.map((d) => {
            const valori = filtrate.map((r) => ({ id: r.profilo_id, v: r.risposte[d.id] })).filter((x) => x.v)
            if (d.tipo === 'voto') {
              const voti = valori.map((x) => x.v!.voto).filter((n): n is number => !!n)
              const m = media(voti)
              const commenti = valori.filter((x) => x.v!.commento?.trim())
              return (
                <section key={d.id} className="scheda">
                  <div className="riga"><h3 className="cresce" style={{ margin: 0 }}>{d.testo}</h3><strong style={{ fontSize: '1.3rem' }}>{m ?? '—'}</strong></div>
                  <div className="barra-media" style={{ margin: '8px 0' }} aria-hidden><span style={{ width: `${((m ?? 0) / 5) * 100}%` }} /></div>
                  <p className="sotto">{[1, 2, 3, 4, 5].map((n) => `${n}: ${voti.filter((v) => v === n).length}`).join(' · ')}</p>
                  {commenti.length > 0 && <ul className="lista">{commenti.map((c) => <li key={c.id}><span className="sotto">{nome(c.id)} ({c.v!.voto}):</span> {c.v!.commento}</li>)}</ul>}
                </section>
              )
            }
            if (d.tipo === 'scelta') {
              return (
                <section key={d.id} className="scheda">
                  <h3>{d.testo}</h3>
                  <p>{(d.opzioni ?? []).map((o) => `${o}: ${valori.filter((x) => x.v!.scelta === o).length}`).join(' · ')}</p>
                </section>
              )
            }
            const testi = valori.filter((x) => x.v!.testo?.trim())
            return (
              <section key={d.id} className="scheda">
                <h3>{d.testo}</h3>
                {testi.length === 0 ? <p className="sotto">Nessuna risposta.</p> : <ul className="lista">{testi.map((t) => <li key={t.id}><span className="sotto">{nome(t.id)}:</span> {t.v!.testo}</li>)}</ul>}
              </section>
            )
          })}
          {q.tipo === 'finale' && (
            <section className="scheda">
              <h2>Apertura anticipata</h2>
              <p className="sotto">Apri la verifica finale a una persona prima del suo ultimo giorno di presenza.</p>
              {anticipi.length > 0 && (
                <ul className="lista">{anticipi.map((id) => <li key={id} className="riga"><span className="cresce">{nome(id)}</span><button className="icona-btn" aria-label={`Togli ${nome(id)}`} onClick={() => anticipa(id, false)}><Trash2 size={18} /></button></li>)}</ul>
              )}
              <div className="fila-pulsanti">
                <select aria-label="Persona" value={nuovoAnticipo} onChange={(e) => setNuovoAnticipo(e.target.value)} style={{ flex: 1, minHeight: 44, borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }}>
                  <option value="">Scegli una persona…</option>
                  {persone.filter((p) => !anticipi.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.cognome} {p.nome}</option>)}
                </select>
                <button className="pulsante piccolo" disabled={!nuovoAnticipo} onClick={() => anticipa(nuovoAnticipo, true)}>Apri</button>
              </div>
            </section>
          )}
        </>
      )}

      {modifica && (
        <Dialogo titolo="Domande della verifica" onChiudi={() => setModifica(null)}>
          <Messaggio tipo="errore">{errore}</Messaggio>
          {risposte && risposte.length > 0 && <Messaggio tipo="info">Ci sono già {risposte.length} risposte: cambia il testo delle domande con attenzione.</Messaggio>}
          {modifica.domande.map((d, i) => (
            <div key={d.id} className="riga" style={{ marginBottom: 8, alignItems: 'flex-start' }}>
              <div className="cresce">
                <input aria-label={`Domanda ${i + 1}`} value={d.testo} onChange={(e) => setModifica({ ...modifica, domande: modifica.domande.map((x, j) => (j === i ? { ...x, testo: e.target.value } : x)) })}
                  style={{ width: '100%', minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }} />
                <span className="sotto">{d.tipo === 'voto' ? 'Voto da 1 a 5 + commento' : d.tipo === 'aperta' ? 'Risposta aperta' : `Scelta: ${(d.opzioni ?? []).join(', ')}`}</span>
              </div>
              <button className="icona-btn" aria-label={`Elimina domanda ${i + 1}`} onClick={() => setModifica({ ...modifica, domande: modifica.domande.filter((_, j) => j !== i) })}><Trash2 size={18} /></button>
            </div>
          ))}
          <div className="fila-pulsanti" style={{ marginBottom: 12 }}>
            <button className="pulsante leggero piccolo" onClick={() => setModifica({ ...modifica, domande: [...modifica.domande, { id: 'd' + Date.now().toString(36), testo: '', tipo: 'voto' }] })}><Plus size={18} aria-hidden /> Domanda con voto</button>
            <button className="pulsante leggero piccolo" onClick={() => setModifica({ ...modifica, domande: [...modifica.domande, { id: 'd' + Date.now().toString(36), testo: '', tipo: 'aperta' }] })}><Plus size={18} aria-hidden /> Domanda aperta</button>
          </div>
          {q.tipo === 'settimanale' && (
            <label className="riga" style={{ marginBottom: 16, minHeight: 44 }}>
              <input type="checkbox" checked={modifica.tutte} onChange={(e) => setModifica({ ...modifica, tutte: e.target.checked })} style={{ width: 22, height: 22 }} />
              Applica a tutte le verifiche settimanali
            </label>
          )}
          <div className="fila-pulsanti"><button className="pulsante" onClick={salvaDomande}>Salva</button><button className="pulsante leggero" onClick={() => setModifica(null)}>Annulla</button></div>
        </Dialogo>
      )}
    </>
  )
}
