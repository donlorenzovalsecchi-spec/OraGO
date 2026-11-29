import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Download, FileUp, Plus, Shuffle, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { caricaServizi } from '../../lib/organizzazione'
import { giornoBreve, giorniSettimana, oggiISO } from '../../lib/date'
import { messaggioErrore } from '../../lib/errori'
import { dataIt, scaricaCsv } from '../../lib/esporta'
import { leggiFile } from '../../lib/importUtenti'
import { COLONNE_TURNI, modelloTurniCsv, validaTurni, type RigaTurno } from '../../lib/importTurni'
import { SEDI, type Profilo, type Sede, type Servizio, type Turno } from '../../lib/tipi'
import { Caricamento, Dialogo, Messaggio } from '../../components/Comuni'
import SceltaPersone from '../../components/SceltaPersone'

interface Nuovo { sede: Sede; servizio_id: number; fascia_oraria_id: number; persone: Set<string> }

export default function GestioneTurni() {
  const { settimane, fasceOrarie, fasce } = useSessione()
  const tutti = useMemo(() => settimane.flatMap(giorniSettimana), [settimane])
  const oggi = oggiISO()
  const [giorno, setGiorno] = useState(tutti.includes(oggi) ? oggi : tutti.find((g) => g > oggi) ?? tutti[0] ?? oggi)
  const [sede, setSede] = useState<Sede | ''>('')
  const [servizi, setServizi] = useState<Servizio[]>([])
  const [persone, setPersone] = useState<Profilo[]>([])
  const [turni, setTurni] = useState<Turno[] | null>(null)
  const [nuovo, setNuovo] = useState<Nuovo | null>(null)
  const [anteprima, setAnteprima] = useState<RigaTurno[] | null>(null)
  const [errore, setErrore] = useState('')
  const [esito, setEsito] = useState('')
  const [assegna, setAssegna] = useState<{ settimana: number; invio: boolean } | null>(null)
  const [storico, setStorico] = useState<Pick<Turno, 'profilo_id' | 'servizio_id'>[] | null>(null)

  useEffect(() => {
    caricaServizi(true).then(setServizi).catch((e) => setErrore(messaggioErrore(e)))
    supabase.from('profili').select('*').order('cognome').then(({ data }) => setPersone((data as Profilo[]) ?? []))
  }, [])

  const carica = useCallback(async () => {
    const { data, error } = await supabase.from('turni').select('*').eq('giorno', giorno)
    if (error) setErrore(messaggioErrore(error))
    setTurni((data as Turno[]) ?? [])
  }, [giorno])
  useEffect(() => { carica() }, [carica])

  const nome = (id: string) => { const p = persone.find((x) => x.id === id); return p ? `${p.cognome} ${p.nome}` : '—' }
  const filtrati = (turni ?? []).filter((t) => !sede || t.sede === sede)

  async function aggiungi(e: FormEvent) {
    e.preventDefault()
    if (!nuovo || !nuovo.persone.size) return
    setErrore('')
    const righe = [...nuovo.persone].map((profilo_id) => ({ giorno, sede: nuovo.sede, servizio_id: nuovo.servizio_id, fascia_oraria_id: nuovo.fascia_oraria_id, profilo_id }))
    const { error } = await supabase.from('turni').upsert(righe, { onConflict: 'giorno,sede,servizio_id,fascia_oraria_id,profilo_id', ignoreDuplicates: true })
    if (error) return setErrore(messaggioErrore(error))
    setNuovo(null)
    carica()
  }

  const settimanaDel = (g: string) => settimane.find((s) => g >= s.inizio && g <= s.fine)?.numero ?? settimane[0]?.numero ?? 1

  // Assegnazione casuale ed equa (funzione nel database): riempie solo i posti liberi della settimana
  async function assegnaCaso() {
    if (!assegna) return
    const s = settimane.find((x) => x.numero === assegna.settimana)
    if (!s) return
    setAssegna({ ...assegna, invio: true })
    setErrore('')
    const { data, error } = await supabase.rpc('assegna_turni_casuali', { p_dal: s.inizio, p_al: s.fine })
    setAssegna(null)
    if (error) return setErrore(messaggioErrore(error))
    const r = (data as { assegnati: number; scoperti: number }[])?.[0]
    setEsito(`Settimana ${s.numero}: assegnati ${r?.assegnati ?? 0} turni.` + (r?.scoperti ? ` ${r.scoperti} posti sono rimasti vuoti: non c'erano animatori presenti e liberi.` : ''))
    carica()
    setStorico(null)
  }

  async function togliCasuali() {
    if (!assegna) return
    const s = settimane.find((x) => x.numero === assegna.settimana)
    if (!s) return
    setErrore('')
    const { error, count } = await supabase.from('turni').delete({ count: 'exact' }).eq('automatico', true).gte('giorno', s.inizio).lte('giorno', s.fine)
    setAssegna(null)
    if (error) return setErrore(messaggioErrore(error))
    setEsito(`Settimana ${s.numero}: tolti ${count ?? 0} turni assegnati a caso.`)
    carica()
    setStorico(null)
  }

  async function caricaStorico() {
    const { data, error } = await supabase.from('turni').select('profilo_id, servizio_id')
    if (error) return setErrore(messaggioErrore(error))
    setStorico((data as Pick<Turno, 'profilo_id' | 'servizio_id'>[]) ?? [])
  }

  async function togli(t: Turno) {
    const { error } = await supabase.from('turni').delete().eq('id', t.id)
    if (error) setErrore(messaggioErrore(error))
    carica()
  }

  async function scegliFile(file?: File) {
    if (!file) return
    setErrore('')
    setEsito('')
    try {
      const dati = await leggiFile(file)
      if (!dati.length) throw new Error('Il file è vuoto o manca la riga di intestazione.')
      setAnteprima(validaTurni(dati, { servizi, fasceOrarie, profili: persone, settimane }))
    } catch (err) {
      setErrore(messaggioErrore(err))
    }
  }

  async function importa() {
    if (!anteprima) return
    const buone = anteprima.filter((r) => !r.errori.length)
    const { error } = await supabase.from('turni').upsert(
      buone.map(({ giorno, sede, servizio_id, fascia_oraria_id, profilo_id }) => ({ giorno, sede, servizio_id, fascia_oraria_id, profilo_id })),
      { onConflict: 'giorno,sede,servizio_id,fascia_oraria_id,profilo_id', ignoreDuplicates: true },
    )
    if (error) return setErrore(messaggioErrore(error))
    setEsito(`Importati ${buone.length} turni.`)
    setAnteprima(null)
    carica()
  }

  async function esportaTutti() {
    const { data, error } = await supabase.from('turni').select('*').order('giorno')
    if (error) return setErrore(messaggioErrore(error))
    const righe = ((data as Turno[]) ?? []).map((t) => [dataIt(t.giorno), t.sede, servizi.find((s) => s.id === t.servizio_id)?.nome, fasceOrarie.find((f) => f.id === t.fascia_oraria_id)?.nome, nome(t.profilo_id), persone.find((p) => p.id === t.profilo_id)?.email])
    scaricaCsv('turni.csv', [['Data', 'Sede', 'Servizio', 'Fascia oraria', 'Persona', 'Email'], ...righe])
  }

  function scaricaModello() {
    const url = URL.createObjectURL(new Blob(['﻿' + modelloTurniCsv()], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'modello-turni.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const serviziAttivi = servizi.filter((s) => s.attivo)
  const foAttive = fasceOrarie.filter((f) => f.attiva)
  const errate = anteprima?.filter((r) => r.errori.length) ?? []

  return (
    <>
      <h1>Turni di servizio</h1>
      <div className="fila-pulsanti">
        <div className="campo" style={{ flex: 2, minWidth: 170 }}>
          <label htmlFor="gt-giorno">Giorno</label>
          <select id="gt-giorno" value={giorno} onChange={(e) => setGiorno(e.target.value)}>
            {tutti.map((g) => <option key={g} value={g}>{giornoBreve(g)} {dataIt(g).slice(0, 5)}</option>)}
          </select>
        </div>
        <div className="campo" style={{ flex: 1, minWidth: 120 }}>
          <label htmlFor="gt-sede">Sede</label>
          <select id="gt-sede" value={sede} onChange={(e) => setSede(e.target.value as Sede | '')}>
            <option value="">Tutte</option><option value="Luino">Luino</option><option value="Creva">Creva</option>
          </select>
        </div>
      </div>
      <div className="fila-pulsanti" style={{ marginBottom: 12 }}>
        <button className="pulsante piccolo" disabled={!serviziAttivi.length || !foAttive.length}
          onClick={() => { setErrore(''); setNuovo({ sede: sede || 'Luino', servizio_id: serviziAttivi[0].id, fascia_oraria_id: foAttive[0].id, persone: new Set() }) }}>
          <Plus size={18} aria-hidden /> Turno
        </button>
        <label className="pulsante secondario piccolo">
          <FileUp size={18} aria-hidden /> Importa
          <input type="file" accept=".csv,.xlsx,text/csv" hidden onChange={(e) => { scegliFile(e.target.files?.[0]); e.target.value = '' }} />
        </label>
        <button className="pulsante secondario piccolo" disabled={!settimane.length} onClick={() => { setErrore(''); setEsito(''); setAssegna({ settimana: settimanaDel(giorno), invio: false }) }}>
          <Shuffle size={18} aria-hidden /> Assegna a caso
        </button>
        <button className="pulsante secondario piccolo" onClick={esportaTutti}><Download size={18} aria-hidden /> Esporta tutti</button>
      </div>
      <Messaggio tipo="errore">{!nuovo && errore}</Messaggio>
      <Messaggio tipo="ok">{esito}</Messaggio>

      {anteprima && (
        <section className="scheda">
          <h2>Anteprima import</h2>
          <p>{anteprima.length} righe: <strong>{anteprima.length - errate.length} pronte</strong>{errate.length > 0 && <>, <strong style={{ color: 'var(--urgente-testo)' }}>{errate.length} con errori</strong> (non verranno importate)</>}.</p>
          {errate.length > 0 && (
            <ul className="lista">{errate.map((r) => <li key={r.riga}><strong>Riga {r.riga}</strong>: {r.errori.join('; ')}</li>)}</ul>
          )}
          <div className="fila-pulsanti" style={{ marginTop: 8 }}>
            <button className="pulsante" disabled={anteprima.length === errate.length} onClick={importa}>Importa {anteprima.length - errate.length} turni</button>
            <button className="pulsante leggero" onClick={() => setAnteprima(null)}>Annulla</button>
          </div>
        </section>
      )}

      {!turni ? <Caricamento /> : filtrati.length === 0 ? <div className="scheda vuoto">Nessun turno per questo giorno.</div> : (['Luino', 'Creva'] as Sede[]).filter((s) => filtrati.some((t) => t.sede === s)).map((s) => (
        <section key={s} className="scheda">
          <h2>{SEDI[s]}</h2>
          {fasceOrarie.map((fo) => {
            const delFo = filtrati.filter((t) => t.sede === s && t.fascia_oraria_id === fo.id)
            if (!delFo.length) return null
            return (
              <div key={fo.id} style={{ marginBottom: 12 }}>
                <h3>{fo.nome}</h3>
                <ul className="lista">
                  {servizi.filter((sv) => delFo.some((t) => t.servizio_id === sv.id)).map((sv) => (
                    <li key={sv.id}>
                      <strong>{sv.nome}</strong>
                      <div className="fila-pulsanti" style={{ marginTop: 6 }}>
                        {delFo.filter((t) => t.servizio_id === sv.id).map((t) => (
                          <span key={t.id} className="badge neutro" style={{ paddingRight: 2 }} title={t.automatico ? 'Assegnato a caso' : undefined}>
                            {t.automatico && <Shuffle size={12} aria-label="Assegnato a caso" style={{ marginRight: 4 }} />}
                            {nome(t.profilo_id)}
                            <button onClick={() => togli(t)} aria-label={`Togli ${nome(t.profilo_id)}`} style={{ background: 'none', border: 0, cursor: 'pointer', color: 'inherit', display: 'inline-flex', padding: 4 }}><X size={14} /></button>
                          </span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </section>
      ))}

      <details className="scheda" onToggle={(e) => (e.target as HTMLDetailsElement).open && !storico && caricaStorico()}>
        <summary><strong>Quanti turni ha fatto ciascuno</strong></summary>
        <p className="sotto">Tutti i turni dell'estate, assegnati a mano o a caso. «Assegna a caso» sceglie prima chi ha fatto meno volte quel servizio, poi chi ha fatto meno turni in tutto.</p>
        {!storico ? <Caricamento /> : (
          <div className="tabella-wrap">
            <table className="tabella">
              <thead><tr><th>Animatore</th><th>Totale</th>{serviziAttivi.map((sv) => <th key={sv.id}>{sv.nome}</th>)}</tr></thead>
              <tbody>
                {persone.filter((p) => p.attivo && p.tipo === 'animatore')
                  .map((p) => ({ p, miei: storico.filter((t) => t.profilo_id === p.id) }))
                  .sort((a, b) => a.miei.length - b.miei.length || a.p.cognome.localeCompare(b.p.cognome))
                  .map(({ p, miei }) => (
                    <tr key={p.id}>
                      <td>{p.cognome} {p.nome}</td><td><strong>{miei.length}</strong></td>
                      {serviziAttivi.map((sv) => <td key={sv.id}>{miei.filter((t) => t.servizio_id === sv.id).length || ''}</td>)}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </details>

      <div className="scheda">
        <p className="sotto" style={{ margin: 0 }}>
          Import da Excel o CSV con le colonne <code>{COLONNE_TURNI.join(', ')}</code> (una riga per persona).{' '}
          <button className="pulsante leggero piccolo" onClick={scaricaModello}>Scarica il modello</button>
          {' '}Servizi e fasce orarie si gestiscono in <Link to="/coord/liste">Liste</Link>.
        </p>
      </div>

      {assegna && (
        <Dialogo titolo="Assegna i turni a caso" onChiudi={() => !assegna.invio && setAssegna(null)}>
          <div className="campo">
            <label htmlFor="as-sett">Settimana</label>
            <select id="as-sett" value={assegna.settimana} onChange={(e) => setAssegna({ ...assegna, settimana: Number(e.target.value) })}>
              {settimane.map((s) => <option key={s.numero} value={s.numero}>Settimana {s.numero} · {dataIt(s.inizio).slice(0, 5)}–{dataIt(s.fine).slice(0, 5)}</option>)}
            </select>
          </div>
          <ul className="sotto" style={{ paddingLeft: 18 }}>
            <li>Riempie solo i posti ancora liberi: i turni già inseriti restano.</li>
            <li>Sceglie animatori presenti in quel giorno e fascia oraria, del proprio oratorio, non già in un altro turno, gioco da spiegare o laboratorio.</li>
            <li>Fa girare tutti: prima chi ha fatto meno volte quel servizio, poi chi ha fatto meno turni, a parità a caso.</li>
            <li>Quanti posti, in quali oratori e fasce orarie si decide in <Link to="/coord/liste">Liste › Servizi</Link>.</li>
          </ul>
          <div className="fila-pulsanti">
            <button className="pulsante" disabled={assegna.invio} onClick={assegnaCaso}><Shuffle size={18} aria-hidden /> {assegna.invio ? 'Assegnazione…' : 'Assegna'}</button>
            <button className="pulsante leggero" disabled={assegna.invio} onClick={togliCasuali}>Togli quelli assegnati a caso</button>
          </div>
        </Dialogo>
      )}

      {nuovo && (
        <Dialogo titolo={`Nuovo turno · ${giornoBreve(giorno)}`} onChiudi={() => setNuovo(null)}>
          <form onSubmit={aggiungi}>
            <Messaggio tipo="errore">{errore}</Messaggio>
            <div className="campo">
              <label htmlFor="n-sede">Sede</label>
              <select id="n-sede" value={nuovo.sede} onChange={(e) => setNuovo({ ...nuovo, sede: e.target.value as Sede })}>
                <option value="Luino">{SEDI.Luino}</option><option value="Creva">{SEDI.Creva}</option>
              </select>
            </div>
            <div className="campo">
              <label htmlFor="n-serv">Servizio</label>
              <select id="n-serv" value={nuovo.servizio_id} onChange={(e) => setNuovo({ ...nuovo, servizio_id: Number(e.target.value) })}>
                {serviziAttivi.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="n-fo">Fascia oraria</label>
              <select id="n-fo" value={nuovo.fascia_oraria_id} onChange={(e) => setNuovo({ ...nuovo, fascia_oraria_id: Number(e.target.value) })}>
                {foAttive.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
              </select>
            </div>
            <SceltaPersone persone={persone.filter((p) => p.attivo)} fasce={fasce} scelte={nuovo.persone} onCambia={(s) => setNuovo({ ...nuovo, persone: s })} />
            <div className="fila-pulsanti"><button className="pulsante" disabled={!nuovo.persone.size}>Aggiungi {nuovo.persone.size || ''}</button><button type="button" className="pulsante leggero" onClick={() => setNuovo(null)}>Annulla</button></div>
          </form>
        </Dialogo>
      )}
    </>
  )
}
