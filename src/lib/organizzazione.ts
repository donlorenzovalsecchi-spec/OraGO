import { supabase } from './supabase'
import { caricaNomi } from './nomi'
import type { Laboratorio, NomeProfilo, Servizio, Turno } from './tipi'

export interface LaboratorioCompleto extends Laboratorio { animatori: string[]; mio: boolean }

export async function caricaLaboratori(mioId?: string, ancheNonAttivi = false): Promise<{ laboratori: LaboratorioCompleto[]; nomi: Map<string, NomeProfilo> }> {
  let q = supabase.from('laboratori').select('*').order('nome')
  if (!ancheNonAttivi) q = q.eq('attivo', true)
  const [l, a] = await Promise.all([q, supabase.from('laboratori_animatori').select('*')])
  if (l.error) throw l.error
  if (a.error) throw a.error
  const assegnati = (a.data as { laboratorio_id: string; profilo_id: string }[]) ?? []
  const nomi = await caricaNomi(assegnati.map((x) => x.profilo_id))
  const laboratori = ((l.data as Laboratorio[]) ?? []).map((lab) => {
    const animatori = assegnati.filter((x) => x.laboratorio_id === lab.id).map((x) => x.profilo_id)
    return { ...lab, animatori, mio: !!mioId && animatori.includes(mioId) }
  })
  laboratori.sort((x, y) => Number(y.mio) - Number(x.mio))
  return { laboratori, nomi }
}

export async function caricaServizi(ancheNonAttivi = false): Promise<Servizio[]> {
  let q = supabase.from('servizi').select('*').order('ordine').order('nome')
  if (!ancheNonAttivi) q = q.eq('attivo', true)
  const { data, error } = await q
  if (error) throw error
  return (data as Servizio[]) ?? []
}

export async function caricaTurni(dal: string, al = dal): Promise<{ turni: Turno[]; nomi: Map<string, NomeProfilo> }> {
  const { data, error } = await supabase.from('turni').select('*').gte('giorno', dal).lte('giorno', al).order('giorno')
  if (error) throw error
  const turni = (data as Turno[]) ?? []
  return { turni, nomi: await caricaNomi(turni.map((t) => t.profilo_id)) }
}

export async function mieiTurni(profiloId: string, giorno: string): Promise<Turno[]> {
  const { data } = await supabase.from('turni').select('*').eq('profilo_id', profiloId).eq('giorno', giorno)
  return (data as Turno[]) ?? []
}

export function orarioLab(l: Laboratorio): string {
  const o = [l.ora_inizio?.slice(0, 5), l.ora_fine?.slice(0, 5)].filter(Boolean).join('–')
  return o
}

export function giorniLab(giorni: number[]): string {
  const n = ['', 'lun', 'mar', 'mer', 'gio', 'ven']
  if (giorni.length === 5) return 'tutti i giorni'
  return giorni.slice().sort().map((g) => n[g]).join(', ')
}
