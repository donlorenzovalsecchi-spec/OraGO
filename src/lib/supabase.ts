import { createClient } from '@supabase/supabase-js'

// Solo URL e chiave PUBBLICA: la protezione dei dati è data dalle regole RLS del database.
// Mai mettere qui la chiave service_role o altre chiavi segrete.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://owqmvpozmmrbyuyzpcfj.supabase.co'
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_fYxKJaB6c20sksQIY5ApXg_3FPPrFmp'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
})
