import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, ClipboardCheck } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { supabase } from '../lib/supabase'
import { mieiQuestionari, type QuestionarioStato } from '../lib/verifiche'
import { messaggioErrore } from '../lib/errori'
import { dataOra, scadenzaTesto } from '../lib/date'
import type { ValoreRisposta } from '../lib/tipi'
import { Caricamento, Messaggio } from '../components/Comuni'

function Compila({ stato, profiloId, onSalvato }: { stato: QuestionarioStato; profiloId: string; onSalvato: () => void }) {
  const { q, risposta } = stato
  const [valori, setValori] = useState<Record<string, ValoreRisposta>>(risposta?.risposte ?? {})
  const [invio, setInvio] = useState(false)
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)
  const set = (id: string, v: ValoreRisposta) => setValori((x) => ({ ...x, [id]: { ...x[id], ...v } }))
  const mancanti = q.domande.filter((d) => d.tipo === 'voto' && !valori[d.id]?.voto)

  async function salva(e: FormEvent) {
    e.preventDefault()
    if (mancanti.length) return setMsg({ tipo: 'errore', testo: `Manca il voto per: ${mancanti.map((d) => d.testo).join(', ')}.` })
    setInvio(true)
    const { error } = await supabase.from('risposte').upsert({ questionario_id: q.id, profilo_id: profiloId, risposte: valori }, { onConflict: 'questionario_id,profilo_id' })
    setInvio(false)
    if (error) return setMsg({ tipo: 'errore', testo: messaggioErrore(error) })
    setMsg({ tipo: 'ok', testo: 'Grazie! La tua verifica è stata salvata.' })
    onSalvato()
  }

  return (
    <form className="scheda" onSubmit={salva}>
      <h2><ClipboardCheck size={22} aria-hidden /> {q.titolo}</h2>
      <p className="sotto">Aperta fino a {scadenzaTesto(q.chiusura)}.{risposta && ` Già compilata il ${dataOra(risposta.updated_at)}: puoi modificarla.`}</p>
      {q.domande.map((d) => (
        <div key={d.id} className="campo" style={{ marginBottom: 20 }}>
          <span style={{ fontWeight: 700 }} id={`d-${d.id}`}>{d.testo}</span>
          {d.tipo === 'voto' && (
            <>
              <div className="stelle" role="group" aria-labelledby={`d-${d.id}`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} aria-pressed={valori[d.id]?.voto === n} aria-label={`${n} su 5`} onClick={() => set(d.id, { voto: n })}>{n}</button>
                ))}
              </div>
              <div className="riga sotto" style={{ justifyContent: 'space-between', fontSize: '0.8rem' }}><span>per niente</span><span>moltissimo</span></div>
              <input aria-label={`Commento: ${d.testo}`} placeholder="Commento (facoltativo)" value={valori[d.id]?.commento ?? ''} onChange={(e) => set(d.id, { commento: e.target.value })} />
            </>
          )}
          {d.tipo === 'aperta' && (
            <textarea aria-labelledby={`d-${d.id}`} value={valori[d.id]?.testo ?? ''} onChange={(e) => set(d.id, { testo: e.target.value })} />
          )}
          {d.tipo === 'scelta' && (
            <div className="schede-giorni" role="group" aria-labelledby={`d-${d.id}`}>
              {(d.opzioni ?? []).map((o) => <button type="button" key={o} aria-pressed={valori[d.id]?.scelta === o} onClick={() => set(d.id, { scelta: o })}>{o}</button>)}
            </div>
          )}
        </div>
      ))}
      {msg && <Messaggio tipo={msg.tipo}>{msg.testo}</Messaggio>}
      <button className="pulsante pieno" disabled={invio}>{invio ? 'Salvataggio…' : risposta ? 'Aggiorna la verifica' : 'Invia la verifica'}</button>
    </form>
  )
}

export default function Verifica() {
  const { profilo, settimane } = useSessione()
  const [stati, setStati] = useState<QuestionarioStato[] | null>(null)
  const [errore, setErrore] = useState('')

  const carica = useCallback(async () => {
    if (!profilo) return
    try { setStati(await mieiQuestionari(profilo.id)) } catch (e) { setErrore(messaggioErrore(e)); setStati([]) }
  }, [profilo])
  useEffect(() => { carica() }, [carica])

  if (!stati || !profilo) return <Caricamento />
  const aperti = stati.filter((s) => s.aperto)
  const fatte = stati.filter((s) => !s.aperto && s.risposta)
  const prossima = settimane.find((s) => new Date(s.verifica_apertura) > new Date())

  return (
    <>
      <h1>Verifica</h1>
      <Messaggio tipo="errore">{errore}</Messaggio>
      {aperti.length === 0 && (
        <div className="scheda vuoto">
          <p>In questo momento non ci sono verifiche aperte.</p>
          {prossima && <p className="sotto">La prossima si apre {scadenzaTesto(prossima.verifica_apertura)}.</p>}
          <p className="sotto">La verifica finale si apre dal tuo ultimo giorno di presenza.</p>
        </div>
      )}
      {aperti.map((s) => <Compila key={s.q.id} stato={s} profiloId={profilo.id} onSalvato={carica} />)}
      {fatte.length > 0 && (
        <section className="scheda">
          <h2>Già compilate</h2>
          <ul className="lista">
            {fatte.map((s) => <li key={s.q.id} className="riga"><CheckCircle2 size={20} aria-hidden style={{ color: 'var(--ok)' }} /><span className="cresce">{s.q.titolo}</span><span className="sotto">{dataOra(s.risposta!.updated_at)}</span></li>)}
          </ul>
        </section>
      )}
    </>
  )
}
