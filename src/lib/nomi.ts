import { supabase } from './supabase'
import type { NomeProfilo } from './tipi'

/** Nome e cognome delle persone indicate (solo quelle assegnate a turni o laboratori) */
export async function caricaNomi(ids: string[]): Promise<Map<string, NomeProfilo>> {
  const unici = [...new Set(ids)]
  if (!unici.length) return new Map()
  const { data } = await supabase.rpc('nomi_profili', { ids: unici })
  return new Map(((data as NomeProfilo[]) ?? []).map((p) => [p.id, p]))
}

export const nomeCompleto = (p?: { nome: string; cognome: string }) => (p ? `${p.nome} ${p.cognome}` : '—')
