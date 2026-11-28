import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, ClipboardCheck } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { supabase } from '../lib/supabase'
import { mieiQuestionari, type QuestionarioStato } from '../lib/verifiche'
import { messaggioErrore } from '../lib/errori'
import { dataOra, scadenzaTesto } from '../lib/date'
import type { ValoreRisposta } from '../lib/tipi'
import { Caricamento, Dialogo, Messaggio } from '../components/Comuni'

function Compila({ stato, profiloId, onSalvato }: { stato: QuestionarioStato; profiloId: string; onSalvato: () => void }) {
  const { q } = stato
  const [valori, setValori] = useState<Record<string, ValoreRisposta>>({})
  const [invio, setInvio] = useState(false)
  const [conferma, setConferma] = useState(false)
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)
  const set = (id: string, v: ValoreRisposta) => setValori((x) => ({ ...x, [id]: { ...x[id], ...v } }))
  const mancanti = q.domande.filter((d) => d.tipo === 'voto' && !valori[d.id]?.voto)

  // Prima chiede conferma: dopo l'invio la verifica non si può più modificare (anche il database lo impedisce)
  function chiediConferma(e: FormEvent) {
    e.preventDefault()
    if (mancanti.length) return setMsg({ tipo: 'errore', testo: `Manca il voto per: ${mancanti.map((d) => d.testo).join(', ')}.` })
    setMsg(null)
    setConferma(true)
  }

  async function invia() {
    setInvio(true)
    const { error } = await supabase.from('risposte').insert({ questionario_id: q.id, profilo_id: profiloId, risposte: valori })
    setInvio(false)
    setConferma(false)
    if (error) return setMsg({ tipo: 'errore', testo: messaggioErrore(error) })
    onSalvato()
  }

  return (
    <form className="scheda" onSubmit={chiediConferma}>
      <h2><ClipboardCheck size={22} aria-hidden /> {q.titolo}</h2>
      <p className="sotto">Aperta fino a {scadenzaTesto(q.chiusura)}. Una volta inviata non si può più modificare.</p>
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
      <button className="pulsante pieno" disabled={invio}>Invia la verifica</button>
      {conferma && (
        <Dialogo titolo="Inviare la verifica?" onChiudi={() => !invio && setConferma(false)}>
          <p>Dopo l'invio non potrai più modificarla. Se vuoi ricontrollare le risposte, torna a modificare.</p>
          <div className="fila-pulsanti">
            <button type="button" className="pulsante pieno" disabled={invio} onClick={invia}>{invio ? 'Invio…' : 'Sì, invia'}</button>
            <button type="button" className="pulsante leggero" disabled={invio} onClick={() => setConferma(false)}>Torna a modificare</button>
          </div>
        </Dialogo>
      )}
    </form>
  )
}

export default function Verifica() {
  const { profilo, settimane } = useSessione()
  const [stati, setStati] = useState<QuestionarioStato[] | null>(null)
  const [errore, setErrore] = useState('')
  const [grazie, setGrazie] = useState(false)

  const carica = useCallback(async () => {
    if (!profilo) return
    try { setStati(await mieiQuestionari(profilo.id)) } catch (e) { setErrore(messaggioErrore(e)); setStati([]) }
  }, [profilo])
  useEffect(() => { carica() }, [carica])

  if (!stati || !profilo) return <Caricamento />
  const aperti = stati.filter((s) => s.aperto && !s.risposta)
  const fatte = stati.filter((s) => s.risposta)
  const prossima = settimane.find((s) => new Date(s.verifica_apertura) > new Date())

  return (
    <>
      <h1>Verifica</h1>
      <Messaggio tipo="errore">{errore}</Messaggio>
      {grazie && <Messaggio tipo="ok">Grazie! La tua verifica è stata inviata.</Messaggio>}
      {aperti.length === 0 && (
        <div className="scheda vuoto">
          <p>In questo momento non ci sono verifiche aperte.</p>
          {prossima && <p className="sotto">La prossima si apre {scadenzaTesto(prossima.verifica_apertura)}.</p>}
          <p className="sotto">La verifica finale si apre dal tuo ultimo giorno di presenza.</p>
        </div>
      )}
      {aperti.map((s) => <Compila key={s.q.id} stato={s} profiloId={profilo.id} onSalvato={() => { setGrazie(true); carica() }} />)}
      {fatte.length > 0 && (
        <section className="scheda">
          <h2>Già inviate</h2>
          <ul className="lista">
            {fatte.map((s) => <li key={s.q.id} className="riga"><CheckCircle2 size={20} aria-hidden style={{ color: 'var(--ok)' }} /><span className="cresce">{s.q.titolo}</span><span className="sotto">{dataOra(s.risposta!.updated_at)}</span></li>)}
          </ul>
        </section>
      )}
    </>
  )
}
