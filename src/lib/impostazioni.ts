import { supabase } from './supabase'

// Impostazioni generali scritte dal coordinatore e lette da tutti (tabella "impostazioni").
// Il numero per le urgenze sta solo nel database, mai nel codice.

export interface Emergenza { nome: string; telefono: string }

export async function caricaEmergenza(): Promise<Emergenza | null> {
  const { data } = await supabase.from('impostazioni').select('chiave, valore').in('chiave', ['emergenza_nome', 'emergenza_telefono'])
  const m = new Map(((data as { chiave: string; valore: string }[]) ?? []).map((r) => [r.chiave, r.valore]))
  const telefono = m.get('emergenza_telefono')
  return telefono ? { nome: m.get('emergenza_nome') ?? '', telefono } : null
}

export async function salvaEmergenza(e: Emergenza) {
  const telefono = e.telefono.replace(/[^\d+]/g, '')
  if (!telefono) {
    const { error } = await supabase.from('impostazioni').delete().in('chiave', ['emergenza_nome', 'emergenza_telefono'])
    return error
  }
  const { error } = await supabase.from('impostazioni').upsert([
    { chiave: 'emergenza_nome', valore: e.nome.trim() || 'il responsabile' },
    { chiave: 'emergenza_telefono', valore: telefono },
  ] as never)
  return error
}

/** Numero da comporre: aggiunge il prefisso italiano se manca */
export const numeroTel = (t: string) => (t.startsWith('+') || t.startsWith('00') ? t : `+39${t}`)
