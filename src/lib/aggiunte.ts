import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import { leggi, scrivi } from './strumenti'

// Contenuti dei giochi di gruppo aggiunti dagli animatori (tabella contenuti_giochi), condivisi con tutti.
// Una copia resta sul telefono, così i giochi funzionano anche senza rete.

export type GiocoAggiunte = 'psicologo' | 'mimo' | 'vietate' | 'infiltrato' | 'venti' | 'orchestra'
  | 'indovinelli' | 'verofalso' | 'canzoni' | 'disegno' | 'storia' | 'catena' | 'ncc' | 'imitare'
export interface Aggiunta {
  id: string
  gioco: GiocoAggiunte
  categoria: string | null
  testo: string
  livello: 1 | 2 | 3 | null
  vietate: string[] | null
  simile: string | null
  autore_id: string | null
  created_at: string
}
export type NuovaAggiunta = Pick<Aggiunta, 'testo'> & Partial<Pick<Aggiunta, 'categoria' | 'livello' | 'vietate' | 'simile'>>

const chiave = (g: GiocoAggiunte) => `aggiunte.${g}`

/** Le aggiunte di un gioco: subito quelle salvate sul telefono, poi quelle aggiornate dal database */
export function useAggiunte(gioco: GiocoAggiunte) {
  const [lista, setLista] = useState<Aggiunta[]>(() => leggi(chiave(gioco), [] as Aggiunta[]))
  const [errore, setErrore] = useState('')

  const carica = useCallback(async () => {
    const { data, error } = await supabase.from('contenuti_giochi')
      .select('id, gioco, categoria, testo, livello, vietate, simile, autore_id, created_at')
      .eq('gioco', gioco).order('created_at')
    if (error || !data) return
    setLista(data as Aggiunta[]); scrivi(chiave(gioco), data)
  }, [gioco])
  useEffect(() => { void carica() }, [carica])

  async function aggiungi(nuova: NuovaAggiunta): Promise<boolean> {
    setErrore('')
    const { error } = await supabase.from('contenuti_giochi').insert({ gioco, ...nuova })
    if (error) {
      setErrore(error.code === '23505' ? 'C\'è già: qualcuno l\'ha aggiunto prima di te.' : navigator.onLine ? 'Non sono riuscito a salvarlo. Riprova.' : 'Serve la rete per aggiungere: riprova quando sei connesso.')
      return false
    }
    await carica()
    return true
  }
  async function togli(id: string) {
    setErrore('')
    const { error } = await supabase.from('contenuti_giochi').delete().eq('id', id)
    if (error) { setErrore('Non sono riuscito a toglierlo. Riprova con la rete.'); return }
    await carica()
  }
  return { lista, aggiungi, togli, errore }
}
