import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Fascia, FasciaOraria, Profilo, Settimana } from '../lib/tipi'

interface Stato {
  caricamento: boolean
  sessione: Session | null
  profilo: Profilo | null
  fasce: Fascia[]
  settimane: Settimana[]
  fasceOrarie: FasciaOraria[]
  isCoordinatore: boolean
  isAdulto: boolean
  /** Ha completato l'iscrizione (anagrafica e disponibilità) */
  iscritto: boolean
  ricarica: () => Promise<void>
  esci: () => Promise<void>
}

const Ctx = createContext<Stato | null>(null)

export function SessioneProvider({ children }: { children: ReactNode }) {
  const [sessione, setSessione] = useState<Session | null>(null)
  const [profilo, setProfilo] = useState<Profilo | null>(null)
  const [fasce, setFasce] = useState<Fascia[]>([])
  const [settimane, setSettimane] = useState<Settimana[]>([])
  const [fasceOrarie, setFasceOrarie] = useState<FasciaOraria[]>([])
  const [caricamento, setCaricamento] = useState(true)
  const [iscritto, setIscritto] = useState(false)

  const carica = useCallback(async (s: Session | null) => {
    if (!s) {
      setProfilo(null)
      setCaricamento(false)
      return
    }
    const [p, f, w, o] = await Promise.all([
      supabase.from('profili').select('*').eq('user_id', s.user.id).maybeSingle(),
      supabase.from('fasce').select('*').order('ordine'),
      supabase.from('settimane').select('*').order('numero'),
      supabase.from('fasce_orarie').select('*').order('ordine'),
    ])
    const pr = (p.data as Profilo | null) ?? null
    setProfilo(pr?.attivo ? pr : null)
    if (pr?.attivo) {
      const { data: a } = await supabase.from('anagrafiche').select('profilo_id').eq('profilo_id', pr.id).maybeSingle()
      setIscritto(!!a)
    }
    setFasce((f.data as Fascia[]) ?? [])
    setSettimane((w.data as Settimana[]) ?? [])
    setFasceOrarie((o.data as FasciaOraria[]) ?? [])
    setCaricamento(false)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSessione(data.session)
      carica(data.session)
    })
    const { data } = supabase.auth.onAuthStateChange((evento, s) => {
      setSessione(s)
      if (evento === 'SIGNED_IN' || evento === 'SIGNED_OUT' || evento === 'USER_UPDATED') {
        // fuori dal callback, come raccomandato da supabase-js
        setTimeout(() => carica(s), 0)
      }
    })
    return () => data.subscription.unsubscribe()
  }, [carica])

  const valore: Stato = {
    caricamento,
    sessione,
    profilo,
    fasce,
    settimane,
    fasceOrarie,
    isCoordinatore: profilo?.ruolo === 'coordinatore',
    isAdulto: profilo?.ruolo === 'coordinatore' || profilo?.tipo === 'volontario',
    iscritto,
    ricarica: () => carica(sessione),
    esci: async () => {
      await supabase.auth.signOut()
    },
  }
  return <Ctx.Provider value={valore}>{children}</Ctx.Provider>
}

export function useSessione() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useSessione fuori dal provider')
  return c
}
