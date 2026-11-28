import { useCallback, useEffect, useState } from 'react'
import { Download, History, RotateCcw, Save, Trash2 } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { calcolaClassifica, caricaPunteggi, PREMIO_BUONE_AZIONI, settimaneFinite, unisciSquadre, vincitoriBuoneAzioni } from '../../lib/giochi'
import { caricaNomi, nomeCompleto } from '../../lib/nomi'
import { dataOra, giornoBreve } from '../../lib/date'
import { dataIt, scaricaCsv } from '../../lib/esporta'
import { messaggioErrore } from '../../lib/errori'
import type { NomeProfilo, Punteggio, Squadra, StoricoPunteggio } from '../../lib/tipi'
import { Caricamento, Messaggio } from '../../components/Comuni'

const AZIONI = { inserito: 'Inserito', modificato: 'Modificato', annullato: 'Cancellato', ripristinato: 'Ripristinato' } as const

/** Coordinatore: tutti i punteggi con chi li ha messi, modifica, cancellazione e storico */
export default function StoricoClassifica() {
  const { fasce, profilo, settimane } = useSessione()
  const [fascia, setFascia] = useState(profilo?.fascia_id ?? fasce[0]?.id ?? 0)
  const [squadre, setSquadre] = useState<Squadra[]>([])
  const [punteggi, setPunteggi] = useState<Punteggio[] | null>(null)
  const [tutti, setTutti] = useState<Punteggio[]>([])
  const [storico, setStorico] = useState<StoricoPunteggio[]>([])
  const [nomi, setNomi] = useState<Map<string, NomeProfilo>>(new Map())
  const [modifiche, setModifiche] = useState<Record<string, string | undefined>>({})
  const [aperto, setAperto] = useState<string | null>(null)
  const [errore, setErrore] = useState('')

  const carica = useCallback(async () => {
    try {
      const [s, t, p] = await Promise.all([
        supabase.from('squadre').select('*').order('ordine'),
        caricaPunteggi(),
      ]).then(([s, t]) => [s, t, t.filter((x) => x.fascia_id === fascia)] as const)
      const st = p.length ? await supabase.from('punteggi_storico').select('*').in('punteggio_id', p.map((x) => x.id)).order('il') : { data: [] }
      const ids = [...p.flatMap((x) => [x.inserito_da, x.modificato_da]), ...((st.data as StoricoPunteggio[]) ?? []).map((x) => x.autore_id)].filter((x): x is string => !!x)
      setSquadre((s.data as Squadra[]) ?? [])
      setPunteggi(p)
      setTutti(t)
      setStorico((st.data as StoricoPunteggio[]) ?? [])
      setNomi(await caricaNomi(ids))
    } catch (e) {
      setErrore(messaggioErrore(e))
    }
  }, [fascia])
  useEffect(() => { carica() }, [carica])

  async function esegui(p: PromiseLike<{ error: unknown }>) {
    setErrore('')
    const { error } = await p
    if (error) setErrore(messaggioErrore(error))
    await carica()
  }

  const nomeSq = (id: number) => squadre.find((s) => s.id === id)?.nome ?? '—'
  const chi = (id: string | null) => (id ? nomeCompleto(nomi.get(id)) : '—')

  function esporta() {
    if (!punteggi) return
    scaricaCsv('punteggi.csv', [['Giorno', 'Classifica', 'Gioco', 'Squadra', 'Posizione', 'Punti', 'Motivo', 'Inserito da', 'Inserito il', 'Stato'],
      ...punteggi.map((p) => [dataIt(p.giorno), p.categoria === 'buone_azioni' ? 'Buone azioni' : 'Giochi', p.nome_gioco, nomeSq(p.squadra_id), p.posizione ?? '', p.punti, p.motivo, chi(p.inserito_da), dataOra(p.created_at),
        p.annullato ? 'Cancellato' : p.modificato_il ? `Modificato da ${chi(p.modificato_da)}` : 'Valido'])])
  }

  if (!punteggi) return <Caricamento />
  // Classifica e premi sono di tutte le fasce insieme (squadre con lo stesso nome sommate)
  const unite = unisciSquadre(squadre.filter((s) => s.attiva), tutti)
  const classifica = calcolaClassifica(unite.squadre, unite.punteggi, settimane)
  const premi = settimaneFinite(settimane).map((s) => ({ s, vincitori: vincitoriBuoneAzioni(unite.squadre, unite.punteggi, s) }))

  return (
    <>
      <h1>Storico della classifica</h1>
      <div className="campo">
        <label htmlFor="sc-fascia">Fascia</label>
        <select id="sc-fascia" value={fascia} onChange={(e) => { setPunteggi(null); setFascia(Number(e.target.value)) }}>
          {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
        </select>
      </div>
      <Messaggio tipo="errore">{errore}</Messaggio>
      <div className="scheda">
        <p style={{ margin: 0 }}><strong>Totale di tutte le fasce:</strong> {classifica.map((r) => `${r.posizione}º ${r.squadra.nome} ${r.punti}`).join(' · ') || 'Nessuna squadra.'}</p>
        {premi.length > 0 && (
          <p className="sotto" style={{ margin: '8px 0 0' }}>Premi buone azioni (+{PREMIO_BUONE_AZIONI}): {premi.map(({ s, vincitori }) => `sett. ${s.numero} ${vincitori.map(nomeSq).join(' e ') || 'nessuno'}`).join(' · ')}</p>
        )}
        <button className="pulsante secondario piccolo" style={{ marginTop: 10 }} onClick={esporta}><Download size={18} aria-hidden /> Esporta CSV</button>
      </div>
      <ul className="lista scheda" style={{ padding: '4px var(--spazio)' }}>
        {punteggi.length === 0 && <li className="vuoto">Nessun punteggio inserito.</li>}
        {punteggi.map((p) => {
          const mio = storico.filter((s) => s.punteggio_id === p.id)
          return (
            <li key={p.id}>
              <div className={p.annullato ? 'annullato' : ''}>
                <strong>{nomeSq(p.squadra_id)}</strong> {p.punti > 0 ? '+' : ''}{p.punti} · {p.nome_gioco}{p.categoria === 'buone_azioni' ? ' (buone azioni)' : ''}{p.posizione ? ` (${p.posizione}º)` : ''}
                <span className="sotto" style={{ display: 'block' }}>{giornoBreve(p.giorno)} · messo da {chi(p.inserito_da)}{p.motivo ? ` · ${p.motivo}` : ''}{p.modificato_il ? ` · modificato da ${chi(p.modificato_da)}` : ''}</span>
              </div>
              <div className="fila-pulsanti" style={{ marginTop: 6, alignItems: 'center' }}>
                {!p.annullato && (
                  <>
                    <input aria-label="Nuovi punti" type="number" value={modifiche[p.id] ?? p.punti} onChange={(e) => setModifiche({ ...modifiche, [p.id]: e.target.value })}
                      style={{ width: 90, minHeight: 40, padding: '6px 10px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }} />
                    <button className="pulsante leggero piccolo" disabled={modifiche[p.id] === undefined || Number(modifiche[p.id]) === p.punti}
                      onClick={() => { esegui(supabase.from('punteggi').update({ punti: Number(modifiche[p.id]) }).eq('id', p.id)); setModifiche({ ...modifiche, [p.id]: undefined }) }}><Save size={16} aria-hidden /> Salva</button>
                  </>
                )}
                <button className="pulsante leggero piccolo" onClick={() => esegui(supabase.from('punteggi').update({ annullato: !p.annullato }).eq('id', p.id))}>
                  {p.annullato ? <><RotateCcw size={16} aria-hidden /> Ripristina</> : <><Trash2 size={16} aria-hidden /> Cancella</>}
                </button>
                <button className="pulsante leggero piccolo" aria-expanded={aperto === p.id} onClick={() => setAperto(aperto === p.id ? null : p.id)}><History size={16} aria-hidden /> Storico ({mio.length})</button>
              </div>
              {aperto === p.id && (
                <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.9rem' }}>
                  {mio.map((s) => (
                    <li key={s.id}>{dataOra(s.il)} · {AZIONI[s.azione]} da {chi(s.autore_id)}{s.azione === 'modificato' ? `: ${s.punti_prima} → ${s.punti_dopo}` : s.azione === 'inserito' ? `: ${s.punti_dopo}` : ''}</li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
