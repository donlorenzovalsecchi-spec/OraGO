import { supabase } from './supabase'
import type { Notifica } from './tipi'

const K_LETTI = 'orago.avvisi-letti-fino'
export const lettiFino = () => { try { return localStorage.getItem(K_LETTI) ?? '' } catch { return '' } }
export const segnaLetti = (ts = new Date().toISOString()) => {
  try { localStorage.setItem(K_LETTI, ts) } catch { /* non disponibile */ }
  window.dispatchEvent(new Event('avvisi-letti'))
}

export async function caricaAvvisi(limite = 50): Promise<Notifica[]> {
  const { data, error } = await supabase.from('notifiche').select('*').order('created_at', { ascending: false }).limit(limite)
  if (error) throw error
  return (data as Notifica[]) ?? []
}

export async function contaNonLetti(): Promise<number> {
  const da = lettiFino()
  let q = supabase.from('notifiche').select('id', { count: 'exact', head: true })
  if (da) q = q.gt('created_at', da)
  const { count } = await q
  return count ?? 0
}
