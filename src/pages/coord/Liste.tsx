import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Plus } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { Caricamento, Messaggio } from '../../components/Comuni'

interface Voce { id: number; nome: string; ordine: number; attivo?: boolean; attiva?: boolean }

/** Gestione di una lista semplice: aggiungi, rinomina, ordina, disattiva */
function ListaModificabile({ tabella, titolo, campoAttivo, onCambio, sede, aiuto }: { tabella: 'servizi' | 'fasce_orarie' | 'categorie_segnalazione' | 'campi'; titolo: string; campoAttivo: 'attivo' | 'attiva'; onCambio?: () => void; sede?: 'Luino' | 'Creva'; aiuto?: string }) {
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
            <li key={v.id} className="riga" style={{ opacity: attiva ? 1 : 0.55 }}>
              <input aria-label={`Nome ${v.nome}`} defaultValue={v.nome} className="cresce" style={{ minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }}
                onBlur={(e) => e.target.value.trim() && e.target.value !== v.nome && esegui(supabase.from(tabella).update({ nome: e.target.value.trim() }).eq('id', v.id))} />
              <button className="icona-btn" aria-label="Sposta su" disabled={i === 0} onClick={async () => { await esegui(supabase.from(tabella).update({ ordine: voci[i - 1].ordine }).eq('id', v.id)); await esegui(supabase.from(tabella).update({ ordine: v.ordine }).eq('id', voci[i - 1].id)) }}><ArrowUp size={18} /></button>
              <button className="icona-btn" aria-label="Sposta giù" disabled={i === voci.length - 1} onClick={async () => { await esegui(supabase.from(tabella).update({ ordine: voci[i + 1].ordine }).eq('id', v.id)); await esegui(supabase.from(tabella).update({ ordine: v.ordine }).eq('id', voci[i + 1].id)) }}><ArrowDown size={18} /></button>
              <button className="pulsante leggero piccolo" onClick={() => esegui(supabase.from(tabella).update({ [campoAttivo]: !attiva }).eq('id', v.id))}>{attiva ? 'Disattiva' : 'Attiva'}</button>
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

export default function Liste() {
  const { ricarica } = useSessione()
  return (
    <>
      <h1>Liste</h1>
      <p className="sotto">Le voci disattivate restano nei dati già inseriti ma non si possono più scegliere.</p>
      <ListaModificabile tabella="servizi" titolo="Servizi dei turni" campoAttivo="attivo" />
      <ListaModificabile tabella="fasce_orarie" titolo="Fasce orarie" campoAttivo="attiva" onCambio={ricarica} />
      <ListaModificabile tabella="campi" titolo="Spazi di gioco – Oratorio di Luino" campoAttivo="attivo" sede="Luino"
        aiuto="Li vedono le fasce di Luino quando propongono un gioco." />
      <ListaModificabile tabella="campi" titolo="Spazi di gioco – Oratorio di Creva" campoAttivo="attivo" sede="Creva"
        aiuto="Li vedono le fasce di Creva quando propongono un gioco." />
      <ListaModificabile tabella="categorie_segnalazione" titolo="Categorie delle segnalazioni" campoAttivo="attiva" />
      <p className="sotto">"Buone azioni" è visibile solo a volontari e coordinatori.</p>
    </>
  )
}
