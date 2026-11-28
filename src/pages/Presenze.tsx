import { useEffect, useMemo, useState } from 'react'
import { Check, Lock } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { chiaveCella, miePresenze, salvaPresenze } from '../lib/presenze'
import { dataOra, giornoBreve, giorniSettimana, scadenzaTesto, settimanaCorrente, settimanaDaConfermare } from '../lib/date'
import { messaggioErrore } from '../lib/errori'
import type { Conferma } from '../lib/tipi'
import { Caricamento, Messaggio } from '../components/Comuni'
import { supabase } from '../lib/supabase'
import type { Disponibilita } from '../lib/tipi'

export default function Presenze() {
  const { settimane, fasceOrarie, profilo } = useSessione()
  const iniziale = settimanaDaConfermare(settimane) ?? settimanaCorrente(settimane)
  const [numero, setNumero] = useState(iniziale?.numero ?? 1)
  const settimana = settimane.find((s) => s.numero === numero)
  const giorni = useMemo(() => (settimana ? giorniSettimana(settimana) : []), [settimana])
  const fo = fasceOrarie.filter((f) => f.attiva)
  const [celle, setCelle] = useState<Set<string> | null>(null)
  const [conferma, setConferma] = useState<Conferma | null>(null)
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)
  const [invio, setInvio] = useState(false)
  const [disp, setDisp] = useState<Disponibilita[] | null>(null)
  useEffect(() => {
    if (!profilo) return
    supabase.from('disponibilita').select('profilo_id, settimana, fascia_oraria_id').eq('profilo_id', profilo.id)
      .then(({ data }) => setDisp((data as Disponibilita[]) ?? []))
  }, [profilo])
  const dispSettimana = fo.filter((f) => disp?.some((d) => d.settimana === numero && d.fascia_oraria_id === f.id))
  const aperta = settimana ? new Date(settimana.scadenza_presenze) >= new Date() : false

  useEffect(() => {
    if (!settimana || !profilo) return
    let vivo = true
    miePresenze(profilo.id, settimana)
      .then(({ presenze, conferma }) => {
        if (!vivo) return
        setCelle(new Set(presenze.map((p) => chiaveCella(p.giorno, p.fascia_oraria_id))))
        setConferma(conferma)
      })
      .catch((e) => vivo && setMsg({ tipo: 'errore', testo: messaggioErrore(e) }))
    return () => { vivo = false }
  }, [settimana, profilo])

  function cambia(k: string) {
    if (!aperta || !celle) return
    const n = new Set(celle)
    if (n.has(k)) n.delete(k)
    else n.add(k)
    setCelle(n)
    setMsg(null)
  }

  function tutto(si: boolean) {
    if (!aperta) return
    setCelle(new Set(si ? giorni.flatMap((g) => fo.map((f) => chiaveCella(g, f.id))) : []))
    setMsg(null)
  }

  async function salva() {
    if (!settimana || !profilo || !celle) return
    setInvio(true)
    try {
      await salvaPresenze(profilo.id, settimana, celle)
      setConferma({ profilo_id: profilo.id, settimana: settimana.numero, confermata_il: new Date().toISOString() })
      setMsg({ tipo: 'ok', testo: celle.size ? 'Presenze confermate. Grazie!' : 'Hai confermato che questa settimana non ci sei.' })
    } catch (e) {
      setMsg({ tipo: 'errore', testo: messaggioErrore(e) })
    } finally {
      setInvio(false)
    }
  }

  if (!settimana) return <Caricamento />

  return (
    <>
      <h1>Presenze</h1>
      <div className="campo">
        <label htmlFor="pr-sett">Settimana</label>
        <select id="pr-sett" value={numero} onChange={(e) => { setCelle(null); setMsg(null); setNumero(Number(e.target.value)) }}>
          {settimane.map((s) => (
            <option key={s.numero} value={s.numero}>Settimana {s.numero} · {giornoBreve(s.inizio)} – {giornoBreve(s.fine)}</option>
          ))}
        </select>
      </div>

      {aperta ? (
        <div className={`scheda ${conferma ? '' : 'promemoria'}`}>
          <p style={{ margin: 0 }}>
            {conferma ? <>Confermate il {dataOra(conferma.confermata_il)}. Puoi modificarle fino a </> : <>Da confermare entro </>}
            <strong>{scadenzaTesto(settimana.scadenza_presenze)}</strong>.
          </p>
        </div>
      ) : (
        <Messaggio tipo="info">
          <Lock size={16} aria-hidden style={{ verticalAlign: 'middle' }} /> La scadenza è passata. Per modifiche chiedi al coordinatore.
        </Messaggio>
      )}

      {disp && (
        <div className="scheda" style={{ padding: '10px var(--spazio)' }}>
          <p style={{ margin: 0 }}>
            <span className="sotto">Disponibilità data all'iscrizione: </span>
            <strong>{dispSettimana.length ? dispSettimana.map((f) => f.nome).join(', ') : 'nessuna'}</strong>
          </p>
          {aperta && dispSettimana.length > 0 && celle && celle.size === 0 && (
            <button className="pulsante leggero piccolo" style={{ marginTop: 6, paddingLeft: 0 }}
              onClick={() => setCelle(new Set(giorni.flatMap((g) => dispSettimana.map((f) => chiaveCella(g, f.id)))))}>
              Parti dalla mia disponibilità
            </button>
          )}
        </div>
      )}
      <p className="sotto">Tocca le fasce orarie in cui ci sei.</p>
      {!celle ? <Caricamento /> : (
        <div className="scheda">
          <div className="griglia-presenze" style={{ gridTemplateColumns: `minmax(72px, auto) repeat(${fo.length}, 1fr)` }}>
            <span />
            {fo.map((f) => <span key={f.id} className="intestazione">{f.nome}</span>)}
            {giorni.map((g) => (
              <div key={g} style={{ display: 'contents' }}>
                <span className="giorno">{giornoBreve(g)}</span>
                {fo.map((f) => {
                  const k = chiaveCella(g, f.id)
                  const si = celle.has(k)
                  return (
                    <button key={k} className="cella" aria-pressed={si} disabled={!aperta}
                      aria-label={`${giornoBreve(g)} ${f.nome}: ${si ? 'presente' : 'assente'}`} onClick={() => cambia(k)}>
                      {si && <Check size={22} aria-hidden />}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
          {aperta && (
            <div className="fila-pulsanti" style={{ marginTop: 12 }}>
              <button className="pulsante leggero piccolo" onClick={() => tutto(true)}>Tutta la settimana</button>
              <button className="pulsante leggero piccolo" onClick={() => tutto(false)}>Non ci sono</button>
            </div>
          )}
        </div>
      )}
      {msg && <Messaggio tipo={msg.tipo}>{msg.testo}</Messaggio>}
      {aperta && celle && (
        <button className="pulsante pieno" onClick={salva} disabled={invio}>
          {invio ? 'Salvataggio…' : `Conferma ${celle.size} ${celle.size === 1 ? 'presenza' : 'presenze'}`}
        </button>
      )}
    </>
  )
}
