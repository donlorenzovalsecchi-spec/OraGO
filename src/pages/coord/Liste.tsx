import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, Plus } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { Caricamento, Messaggio } from '../../components/Comuni'
import type { FasciaOraria, Sede } from '../../lib/tipi'

interface Voce { id: number; nome: string; ordine: number; attivo?: boolean; attiva?: boolean; [k: string]: unknown }
type Esegui = (p: PromiseLike<{ error: unknown }>) => Promise<void>

/** Gestione di una lista semplice: aggiungi, rinomina, ordina, disattiva */
function ListaModificabile({ tabella, titolo, campoAttivo, onCambio, sede, aiuto, extra }: { tabella: 'servizi' | 'fasce_orarie' | 'categorie_segnalazione' | 'campi'; titolo: string; campoAttivo: 'attivo' | 'attiva'; onCambio?: () => void; sede?: 'Luino' | 'Creva'; aiuto?: string; extra?: (v: Voce, esegui: Esegui) => ReactNode }) {
  const [voci, setVoci] = useState<Voce[] | null>(null)
  const [nuova, setNuova] = useState('')
  const [errore, setErrore] = useState('')

  const carica = useCallback(async () => {
    let q = supabase.from(tabella).select('*')
    // Campi da gioco: una lista per oratorio
    if (sede) q = q.eq('sede', sede)
    const { data, error } = await q.order('ordine')
    if (error) setErrore(messaggioErrore(error))
    setVoci((data as Voce[]) ?? [])
  }, [tabella, sede])
  useEffect(() => { carica() }, [carica])

  async function esegui(p: PromiseLike<{ error: unknown }>) {
    setErrore('')
    const { error } = await p
    if (error) setErrore(messaggioErrore(error))
    await carica()
    onCambio?.()
  }

  if (!voci) return <Caricamento />
  return (
    <section className="scheda">
      <h2>{titolo}</h2>
      {aiuto && <p className="sotto">{aiuto}</p>}
      <Messaggio tipo="errore">{errore}</Messaggio>
      <ul className="lista">
        {voci.map((v, i) => {
          const attiva = v[campoAttivo] !== false
          return (
            <li key={v.id} style={{ opacity: attiva ? 1 : 0.55 }}>
              <div className="riga">
              <input aria-label={`Nome ${v.nome}`} defaultValue={v.nome} className="cresce" style={{ flex: 1, minWidth: 0, minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }}
                onBlur={(e) => e.target.value.trim() && e.target.value !== v.nome && esegui(supabase.from(tabella).update({ nome: e.target.value.trim() }).eq('id', v.id))} />
              <button className="icona-btn" aria-label="Sposta su" disabled={i === 0} onClick={async () => { await esegui(supabase.from(tabella).update({ ordine: voci[i - 1].ordine }).eq('id', v.id)); await esegui(supabase.from(tabella).update({ ordine: v.ordine }).eq('id', voci[i - 1].id)) }}><ArrowUp size={18} /></button>
              <button className="icona-btn" aria-label="Sposta giù" disabled={i === voci.length - 1} onClick={async () => { await esegui(supabase.from(tabella).update({ ordine: voci[i + 1].ordine }).eq('id', v.id)); await esegui(supabase.from(tabella).update({ ordine: v.ordine }).eq('id', voci[i + 1].id)) }}><ArrowDown size={18} /></button>
              <button className="pulsante leggero piccolo" onClick={() => esegui(supabase.from(tabella).update({ [campoAttivo]: !attiva }).eq('id', v.id))}>{attiva ? 'Disattiva' : 'Attiva'}</button>
              </div>
              {extra?.(v, (p) => esegui(p))}
            </li>
          )
        })}
      </ul>
      <form className="fila-pulsanti" style={{ marginTop: 8 }} onSubmit={(e) => { e.preventDefault(); if (!nuova.trim()) return; esegui(supabase.from(tabella).insert({ nome: nuova.trim(), ordine: Math.max(0, ...voci.map((x) => x.ordine)) + 1, ...(sede ? { sede } : {}) })); setNuova('') }}>
        <input aria-label="Nuova voce" placeholder="Nuova voce" value={nuova} onChange={(e) => setNuova(e.target.value)} style={{ flex: 1, minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }} />
        <button className="pulsante piccolo"><Plus size={18} aria-hidden /> Aggiungi</button>
      </form>
    </section>
  )
}

const stileInput = { minHeight: 40, padding: '6px 10px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }

/** Orario della fascia oraria: serve all'assegnazione dei turni per non pescare chi gioca o è in laboratorio */
function OrarioFascia({ v, esegui }: { v: Voce; esegui: Esegui }) {
  const salva = (campo: 'ora_inizio' | 'ora_fine', valore: string) =>
    esegui(supabase.from('fasce_orarie').update({ [campo]: valore || null }).eq('id', v.id))
  return (
    <div className="riga sotto" style={{ gap: 8, margin: '6px 0 4px' }}>
      <span>Dalle</span>
      <input type="time" aria-label={`Inizio ${v.nome}`} defaultValue={String(v.ora_inizio ?? '').slice(0, 5)} onBlur={(e) => salva('ora_inizio', e.target.value)} style={{ ...stileInput, flex: 1, minWidth: 0 }} />
      <span>alle</span>
      <input type="time" aria-label={`Fine ${v.nome}`} defaultValue={String(v.ora_fine ?? '').slice(0, 5)} onBlur={(e) => salva('ora_fine', e.target.value)} style={{ ...stileInput, flex: 1, minWidth: 0 }} />
    </div>
  )
}

/** Dove e quando si fa un servizio e quante persone servono: lo usa l'assegnazione casuale dei turni */
function DettagliServizio({ v, esegui, fasceOrarie }: { v: Voce; esegui: Esegui; fasceOrarie: FasciaOraria[] }) {
  const sedi = (v.sedi as Sede[]) ?? []
  const fo = (v.fasce_orarie as number[]) ?? []
  const aggiorna = (dati: Record<string, unknown>) => esegui(supabase.from('servizi').update(dati).eq('id', v.id))
  const cambiaSede = (s: Sede) => {
    const nuove = sedi.includes(s) ? sedi.filter((x) => x !== s) : [...sedi, s]
    if (nuove.length) aggiorna({ sedi: nuove })
  }
  const cambiaFo = (id: number) => aggiorna({ fasce_orarie: fo.includes(id) ? fo.filter((x) => x !== id) : [...fo, id] })
  return (
    <div style={{ margin: '6px 0 4px' }}>
      <div className="schede-giorni" role="group" aria-label={`Oratori di ${v.nome}`}>
        {(['Luino', 'Creva'] as Sede[]).map((s) => <button key={s} type="button" aria-pressed={sedi.includes(s)} onClick={() => cambiaSede(s)}>{s}</button>)}
        <label className="riga sotto" style={{ gap: 6 }}>
          <input type="number" min={1} max={30} aria-label={`Persone per oratorio per ${v.nome}`} defaultValue={Number(v.posti ?? 1)} style={{ ...stileInput, width: 64 }}
            onBlur={(e) => { const n = Math.min(30, Math.max(1, Number(e.target.value) || 1)); if (n !== v.posti) aggiorna({ posti: n }) }} />
          persone{sedi.length > 1 ? ' per oratorio' : ''}
        </label>
      </div>
      <div className="schede-giorni" role="group" aria-label={`Fasce orarie di ${v.nome}`} style={{ marginTop: 6 }}>
        {fasceOrarie.filter((f) => f.attiva).map((f) => <button key={f.id} type="button" aria-pressed={fo.includes(f.id)} onClick={() => cambiaFo(f.id)}>{f.nome}</button>)}
        <span className="sotto">{fo.length ? '' : 'tutte le fasce orarie'}</span>
      </div>
    </div>
  )
}

export default function Liste() {
  const { ricarica, fasceOrarie } = useSessione()
  return (
    <>
      <h1>Liste</h1>
      <p className="sotto">Le voci disattivate restano nei dati già inseriti ma non si possono più scegliere.</p>
      <ListaModificabile tabella="servizi" titolo="Servizi dei turni" campoAttivo="attivo"
        aiuto="Per ogni servizio: in quale oratorio si fa (tutti e due = sdoppiato), quante persone servono e in quali fasce orarie. Lo usa «Assegna a caso» nei Turni."
        extra={(v, esegui) => <DettagliServizio v={v} esegui={esegui} fasceOrarie={fasceOrarie} />} />
      <ListaModificabile tabella="fasce_orarie" titolo="Fasce orarie" campoAttivo="attiva" onCambio={ricarica}
        aiuto="Gli orari servono a non assegnare un turno a chi in quel momento spiega un gioco o è in un laboratorio."
        extra={(v, esegui) => <OrarioFascia v={v} esegui={esegui} />} />
      <ListaModificabile tabella="campi" titolo="Spazi di gioco – Oratorio di Luino" campoAttivo="attivo" sede="Luino"
        aiuto="Li vedono le fasce di Luino quando propongono un gioco." />
      <ListaModificabile tabella="campi" titolo="Spazi di gioco – Oratorio di Creva" campoAttivo="attivo" sede="Creva"
        aiuto="Li vedono le fasce di Creva quando propongono un gioco." />
      <ListaModificabile tabella="categorie_segnalazione" titolo="Categorie delle segnalazioni" campoAttivo="attiva" />
      <p className="sotto">"Buone azioni" è visibile solo a volontari e coordinatori.</p>
    </>
  )
}
