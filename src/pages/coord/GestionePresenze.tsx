import { useCallback, useEffect, useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { chiaveCella } from '../../lib/presenze'
import { giornoBreve, giorniSettimana, scadenzaTesto, settimanaCorrente, settimanaDaConfermare } from '../../lib/date'
import { messaggioErrore } from '../../lib/errori'
import { dataIt, scaricaCsv } from '../../lib/esporta'
import type { Conferma, Presenza, Profilo, Sede } from '../../lib/tipi'
import { Caricamento, Messaggio } from '../../components/Comuni'

export default function GestionePresenze() {
  const { settimane, fasceOrarie, fasce, profilo: io } = useSessione()
  const [numero, setNumero] = useState((settimanaDaConfermare(settimane) ?? settimanaCorrente(settimane))?.numero ?? 1)
  const [fascia, setFascia] = useState(io?.fascia_id ? String(io.fascia_id) : '')
  const [tipo, setTipo] = useState('')
  const settimana = settimane.find((s) => s.numero === numero)
  const giorni = useMemo(() => (settimana ? giorniSettimana(settimana) : []), [settimana])
  const fo = fasceOrarie.filter((f) => f.attiva)
  const colonne = giorni.flatMap((g) => fo.map((f) => ({ g, f, k: chiaveCella(g, f.id) })))
  const [persone, setPersone] = useState<Profilo[] | null>(null)
  const [presenze, setPresenze] = useState<Set<string>>(new Set()) // profilo|giorno|fo
  const [conferme, setConferme] = useState<Set<string>>(new Set())
  const [errore, setErrore] = useState('')

  const carica = useCallback(async () => {
    if (!settimana) return
    const [p, pr, c] = await Promise.all([
      supabase.from('profili').select('*').eq('attivo', true).order('cognome').order('nome'),
      supabase.from('presenze').select('*').gte('giorno', settimana.inizio).lte('giorno', settimana.fine),
      supabase.from('presenze_conferme').select('*').eq('settimana', settimana.numero),
    ])
    const e = p.error ?? pr.error ?? c.error
    if (e) setErrore(messaggioErrore(e))
    setPersone((p.data as Profilo[]) ?? [])
    setPresenze(new Set(((pr.data as Presenza[]) ?? []).map((x) => `${x.profilo_id}|${chiaveCella(x.giorno, x.fascia_oraria_id)}`)))
    setConferme(new Set(((c.data as Conferma[]) ?? []).map((x) => x.profilo_id)))
  }, [settimana])
  useEffect(() => { carica() }, [carica])

  const sedeDi = (p: Profilo): Sede | undefined => fasce.find((f) => f.id === p.fascia_id)?.sede
  const filtrate = (persone ?? []).filter((p) => (!fascia || String(p.fascia_id) === fascia) && (!tipo || p.tipo === tipo))
  const presente = (p: Profilo, k: string) => presenze.has(`${p.id}|${k}`)
  const totale = (lista: Profilo[], k: string) => lista.filter((p) => presente(p, k)).length
  const nonConfermate = filtrate.filter((p) => !conferme.has(p.id))

  async function cambia(p: Profilo, g: string, foId: number) {
    const k = `${p.id}|${chiaveCella(g, foId)}`
    const n = new Set(presenze)
    const r = presenze.has(k)
      ? await supabase.from('presenze').delete().eq('profilo_id', p.id).eq('giorno', g).eq('fascia_oraria_id', foId)
      : await supabase.from('presenze').insert({ profilo_id: p.id, giorno: g, fascia_oraria_id: foId })
    if (r.error) return setErrore(messaggioErrore(r.error))
    if (n.has(k)) n.delete(k)
    else n.add(k)
    setPresenze(n)
  }

  function esporta() {
    if (!settimana) return
    const intest = ['Cognome', 'Nome', 'Tipo', 'Fascia', 'Sede', 'Confermate', ...colonne.map((c) => `${dataIt(c.g)} ${c.f.nome}`), 'Totale']
    const righe = filtrate.map((p) => {
      const celle = colonne.map((c) => (presente(p, c.k) ? 1 : 0))
      return [p.cognome, p.nome, p.tipo, fasce.find((f) => f.id === p.fascia_id)?.nome ?? '', sedeDi(p) ?? '', conferme.has(p.id) ? 'sì' : 'no', ...celle, celle.reduce<number>((a, b) => a + b, 0)]
    })
    const tot = ['Totale', '', '', '', '', '', ...colonne.map((c) => totale(filtrate, c.k)), '']
    scaricaCsv(`presenze-settimana-${settimana.numero}.csv`, [intest, ...righe, tot])
  }

  if (!settimana || !persone) return <Caricamento />

  return (
    <>
      <h1>Presenze</h1>
      <div className="fila-pulsanti">
        <div className="campo" style={{ flex: 1, minWidth: 130 }}>
          <label htmlFor="gp-sett">Settimana</label>
          <select id="gp-sett" value={numero} onChange={(e) => setNumero(Number(e.target.value))}>
            {settimane.map((s) => <option key={s.numero} value={s.numero}>Settimana {s.numero}</option>)}
          </select>
        </div>
        <div className="campo" style={{ flex: 1, minWidth: 150 }}>
          <label htmlFor="gp-fascia">Fascia</label>
          <select id="gp-fascia" value={fascia} onChange={(e) => setFascia(e.target.value)}>
            <option value="">Tutte</option>
            {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
        </div>
        <div className="campo" style={{ flex: 1, minWidth: 130 }}>
          <label htmlFor="gp-tipo">Chi</label>
          <select id="gp-tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Tutti</option><option value="animatore">Animatori</option><option value="volontario">Volontari</option>
          </select>
        </div>
      </div>
      <p className="sotto">Scadenza: {scadenzaTesto(settimana.scadenza_presenze)}. Come coordinatore puoi modificare sempre: tocca una cella.</p>
      <Messaggio tipo="errore">{errore}</Messaggio>

      <section className="scheda">
        <h2>Totali per sede</h2>
        <div className="tabella-wrap">
          <table className="tabella">
            <thead>
              <tr><th className="fisso">Giorno</th>{fo.map((f) => <th key={f.id} className="num">{f.nome}</th>)}</tr>
            </thead>
            <tbody>
              {giorni.map((g) => (
                <tr key={g}>
                  <td className="fisso" style={{ textTransform: 'capitalize' }}>{giornoBreve(g)}</td>
                  {fo.map((f) => (
                    <td key={f.id} className="num">
                      {(['Luino', 'Creva'] as Sede[]).map((s) => `${s === 'Luino' ? 'L' : 'C'} ${totale(filtrate.filter((p) => sedeDi(p) === s), chiaveCella(g, f.id))}`).join(' · ')}
                      <strong style={{ display: 'block' }}>{totale(filtrate, chiaveCella(g, f.id))}</strong>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="sotto">L = San Luigi, Luino · C = Creva · in grassetto il totale (comprese le persone senza fascia).</p>
      </section>

      <section className="scheda">
        <div className="riga" style={{ marginBottom: 8 }}>
          <h2 className="cresce" style={{ margin: 0 }}>Persone ({filtrate.length})</h2>
          <button className="pulsante secondario piccolo" onClick={esporta}><Download size={18} aria-hidden /> CSV</button>
        </div>
        <div className="tabella-wrap">
          <table className="tabella">
            <thead>
              <tr>
                <th className="fisso" rowSpan={2}>Persona</th>
                {giorni.map((g) => <th key={g} colSpan={fo.length} className="num" style={{ textTransform: 'capitalize' }}>{giornoBreve(g)}</th>)}
              </tr>
              <tr>{colonne.map((c) => <th key={c.k} className="num ruotata">{c.f.nome.slice(0, 3)}</th>)}</tr>
            </thead>
            <tbody>
              {filtrate.map((p) => (
                <tr key={p.id}>
                  <td className="fisso">{p.cognome} {p.nome}{!conferme.has(p.id) && <span className="sotto"> · da conf.</span>}</td>
                  {colonne.map((c) => {
                    const si = presente(p, c.k)
                    return (
                      <td key={c.k} className={si ? 'si' : 'num'} style={{ padding: 0 }}>
                        <button onClick={() => cambia(p, c.g, c.f.id)} aria-label={`${p.nome} ${p.cognome} ${giornoBreve(c.g)} ${c.f.nome}: ${si ? 'presente' : 'assente'}`}
                          style={{ width: '100%', minWidth: 36, minHeight: 36, background: 'none', border: 0, color: 'inherit', cursor: 'pointer', fontWeight: 700 }}>
                          {si ? '✓' : ''}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td className="fisso">Totale</td>{colonne.map((c) => <td key={c.k} className="num">{totale(filtrate, c.k)}</td>)}</tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="scheda">
        <h2>Non hanno ancora confermato ({nonConfermate.length})</h2>
        {nonConfermate.length === 0 ? <p className="sotto">Tutti hanno confermato.</p> : (
          <p>{nonConfermate.map((p) => `${p.cognome} ${p.nome}`).join(', ')}</p>
        )}
      </section>
    </>
  )
}
