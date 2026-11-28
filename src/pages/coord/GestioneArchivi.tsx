import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Download, Eye, EyeOff, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { ARCHIVI, caricaArchivio, cerca, chiaveCsv, testoEta, validaCsv, type NomeArchivio, type Voce } from '../../lib/archivi'
import { leggiFile } from '../../lib/importUtenti'
import { scaricaCsv } from '../../lib/esporta'
import { messaggioErrore } from '../../lib/errori'
import { Caricamento, Dialogo, Messaggio } from '../../components/Comuni'

type Bozza = Record<string, string>
type Anteprima = ReturnType<typeof validaCsv>

/** Coordinatore: giochi, domande per quiz e prove tappabuchi (aggiungi, modifica, nascondi, importa ed esporta CSV) */
export default function GestioneArchivi() {
  const [tab, setTab] = useState<NomeArchivio>('archivio_giochi')
  const a = ARCHIVI[tab]
  const [voci, setVoci] = useState<Voce[] | null>(null)
  const [q, setQ] = useState('')
  const [bozza, setBozza] = useState<{ id: string | null; dati: Bozza } | null>(null)
  const [anteprima, setAnteprima] = useState<Anteprima | null>(null)
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)
  const [invio, setInvio] = useState(false)

  const carica = useCallback(async () => {
    try { setVoci(await caricaArchivio(tab)) } catch (e) { setMsg({ tipo: 'errore', testo: messaggioErrore(e) }); setVoci([]) }
  }, [tab])
  useEffect(() => { setVoci(null); setAnteprima(null); carica() }, [carica])

  async function esegui(p: PromiseLike<{ error: unknown }>, ok?: string) {
    setMsg(null)
    const { error } = await p
    if (error) setMsg({ tipo: 'errore', testo: messaggioErrore(error) })
    else if (ok) setMsg({ tipo: 'ok', testo: ok })
    await carica()
    return !error
  }

  function apri(v: Voce | null) {
    const dati: Bozza = {}
    for (const c of a.campi) dati[c.chiave] = v ? String(v[c.chiave] ?? '') : c.chiave === 'eta_min' ? '6' : c.chiave === 'eta_max' ? '14' : c.opzioni?.[c.opzioni.length - 1].valore ?? (c.chiave === 'durata_min' && tab === 'prove_rapide' ? '3' : '')
    setBozza({ id: v?.id ?? null, dati })
  }

  async function salva(e: FormEvent) {
    e.preventDefault()
    if (!bozza) return
    const riga = Object.fromEntries(a.campi.map((c) => {
      const v = bozza.dati[c.chiave].trim()
      return [c.chiave, c.tipo === 'numero' ? (v === '' ? null : Number(v)) : v || null]
    }))
    setInvio(true)
    const ok = await esegui(bozza.id ? supabase.from(tab).update(riga as never).eq('id', bozza.id) : supabase.from(tab).insert(riga as never), 'Salvato.')
    setInvio(false)
    if (ok) setBozza(null)
  }

  async function scegliFile(file: File | undefined) {
    if (!file) return
    setMsg(null)
    try { setAnteprima(validaCsv(a, await leggiFile(file))) } catch (e) { setMsg({ tipo: 'errore', testo: messaggioErrore(e) }) }
  }
  async function importa() {
    if (!anteprima) return
    const buone = anteprima.filter((r) => !r.errori.length).map((r) => r.voce)
    setInvio(true)
    for (let i = 0; i < buone.length; i += 500) {
      const ok = await esegui(supabase.from(tab).insert(buone.slice(i, i + 500) as never))
      if (!ok) { setInvio(false); return }
    }
    setInvio(false)
    setAnteprima(null)
    setMsg({ tipo: 'ok', testo: `Importate ${buone.length} righe.` })
  }

  const esporta = () => scaricaCsv(`${tab}.csv`, [[...a.campi.map((c) => chiaveCsv(c.chiave)), 'attivo'], ...(voci ?? []).map((v) => [...a.campi.map((c) => v[c.chiave] as string | number | null), v.attivo ? 'si' : 'no'])])
  const modello = () => scaricaCsv(`modello-${tab}.csv`, [a.campi.map((c) => chiaveCsv(c.chiave))])

  const elenco = (voci ?? []).filter((v) => cerca(v, a.campi.filter((c) => c.tipo !== 'numero').map((c) => c.chiave), q))

  return (
    <>
      <h1>Archivi per animatori</h1>
      <div className="fila-pulsanti" role="tablist" style={{ marginBottom: 12 }}>
        {Object.values(ARCHIVI).map((x) => (
          <button key={x.tabella} role="tab" aria-selected={tab === x.tabella} className={`pulsante piccolo ${tab === x.tabella ? '' : 'leggero'}`} onClick={() => { setTab(x.tabella); setQ('') }}>{x.nome}</button>
        ))}
      </div>
      {msg && <Messaggio tipo={msg.tipo}>{msg.testo}</Messaggio>}

      <section className="scheda">
        <div className="fila-pulsanti">
          <button className="pulsante piccolo" onClick={() => apri(null)}><Plus size={18} aria-hidden /> Aggiungi {a.singolare}</button>
          <label className="pulsante secondario piccolo" style={{ cursor: 'pointer' }}>
            <Upload size={18} aria-hidden /> Importa CSV o Excel
            <input type="file" accept=".csv,.xlsx,text/csv" className="visually-hidden" onChange={(e) => { scegliFile(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          <button className="pulsante leggero piccolo" onClick={esporta} disabled={!voci?.length}><Download size={18} aria-hidden /> Esporta</button>
          <button className="pulsante leggero piccolo" onClick={modello}>Modello CSV</button>
        </div>
        <p className="sotto" style={{ marginBottom: 0 }}>Colonne del file: {a.campi.map((c) => chiaveCsv(c.chiave)).join(', ')}. Età mancanti = 6–14 anni. Le voci nascoste non le vedono gli animatori.</p>
      </section>

      {anteprima && (
        <section className="scheda">
          <h2>Anteprima dell'import</h2>
          <p>{anteprima.filter((r) => !r.errori.length).length} righe pronte, {anteprima.filter((r) => r.errori.length).length} con errori (non verranno importate).</p>
          <ul className="lista" style={{ maxHeight: 220, overflow: 'auto' }}>
            {anteprima.filter((r) => r.errori.length).map((r) => <li key={r.riga} className="sotto">Riga {r.riga}: {r.errori.join('; ')}</li>)}
          </ul>
          <div className="fila-pulsanti" style={{ marginTop: 8 }}>
            <button className="pulsante" disabled={invio || !anteprima.some((r) => !r.errori.length)} onClick={importa}>{invio ? 'Importazione…' : 'Importa'}</button>
            <button className="pulsante leggero" onClick={() => setAnteprima(null)}>Annulla</button>
          </div>
        </section>
      )}

      <div className="campo"><label htmlFor="ga-cerca">Cerca</label>
        <input id="ga-cerca" type="search" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!voci ? <Caricamento /> : (
        <ul className="lista scheda" style={{ padding: '4px var(--spazio)' }}>
          <li className="sotto">{elenco.length} voci</li>
          {elenco.map((v) => (
            <li key={v.id} className="riga" style={{ padding: '8px 0', opacity: v.attivo ? 1 : 0.55 }}>
              <span className="cresce" style={{ minWidth: 0 }}>
                <strong>{String(v[a.titolo])}</strong>
                <span className="sotto" style={{ display: 'block' }}>{[tab === 'domande_quiz' ? v.risposta : v[tab === 'archivio_giochi' ? 'tipologia' : 'tipo'], tab === 'domande_quiz' ? v.categoria : null, testoEta(v), v.attivo ? null : 'nascosto'].filter(Boolean).join(' · ')}</span>
              </span>
              <button className="icona-btn" aria-label={`Modifica ${v[a.titolo]}`} onClick={() => apri(v)}><Pencil size={18} /></button>
              <button className="icona-btn" aria-label={v.attivo ? 'Nascondi' : 'Mostra'} onClick={() => esegui(supabase.from(tab).update({ attivo: !v.attivo }).eq('id', v.id))}>{v.attivo ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              <button className="icona-btn" aria-label="Elimina" onClick={() => window.confirm('Eliminare definitivamente?') && esegui(supabase.from(tab).delete().eq('id', v.id))}><Trash2 size={18} /></button>
            </li>
          ))}
        </ul>
      )}

      {bozza && (
        <Dialogo titolo={bozza.id ? `Modifica ${a.singolare}` : `Nuovo ${a.singolare}`} onChiudi={() => setBozza(null)}>
          <form onSubmit={salva}>
            {a.campi.map((c) => {
              const id = `ga-${c.chiave}`
              const v = bozza.dati[c.chiave]
              const set = (x: string) => setBozza({ ...bozza, dati: { ...bozza.dati, [c.chiave]: x } })
              return (
                <div key={c.chiave} className="campo"><label htmlFor={id}>{c.etichetta}{c.obbligatorio ? ' *' : ''}</label>
                  {c.tipo === 'lungo' ? <textarea id={id} rows={c.chiave === 'regole' || c.chiave === 'descrizione' ? 5 : 2} required={c.obbligatorio} value={v} onChange={(e) => set(e.target.value)} />
                    : c.tipo === 'scelta' ? <select id={id} value={v} onChange={(e) => set(e.target.value)}>{c.opzioni!.map((o) => <option key={o.valore} value={o.valore}>{o.nome}</option>)}</select>
                    : c.tipo === 'numero' ? <input id={id} type="number" inputMode="numeric" min={c.min} max={c.max} required={c.obbligatorio} value={v} onChange={(e) => set(e.target.value)} />
                    : <>
                        <input id={id} required={c.obbligatorio} list={c.suggerimenti ? `${id}-lista` : undefined} value={v} onChange={(e) => set(e.target.value)} />
                        {c.suggerimenti && <datalist id={`${id}-lista`}>{c.suggerimenti.map((s) => <option key={s} value={s} />)}</datalist>}
                      </>}
                </div>
              )
            })}
            <div className="fila-pulsanti">
              <button className="pulsante" disabled={invio}>Salva</button>
              <button type="button" className="pulsante leggero" onClick={() => setBozza(null)}>Annulla</button>
            </div>
          </form>
        </Dialogo>
      )}
    </>
  )
}
