import { useCallback, useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { dataEstesa, dataOra } from '../../lib/date'
import { dataIt, scaricaCsv } from '../../lib/esporta'
import { GRAVITA, SEDI, type Categoria, type Profilo, type Segnalazione } from '../../lib/tipi'
import { BadgeFascia, Caricamento, Messaggio } from '../../components/Comuni'

export default function GestioneSegnalazioni() {
  const { fasce, profilo: io } = useSessione()
  const [lista, setLista] = useState<Segnalazione[] | null>(null)
  const [categorie, setCategorie] = useState<Categoria[]>([])
  const [autori, setAutori] = useState<Map<string, Profilo>>(new Map())
  const [stato, setStato] = useState<'nuova' | 'gestita' | ''>('nuova')
  const [fascia, setFascia] = useState(io?.fascia_id ? String(io.fascia_id) : '')
  const [categoria, setCategoria] = useState('')
  const [note, setNote] = useState<Record<string, string>>({})
  const [errore, setErrore] = useState('')

  const carica = useCallback(async () => {
    let q = supabase.from('segnalazioni').select('*').order('created_at', { ascending: false }).limit(300)
    if (stato) q = q.eq('stato', stato)
    if (fascia) q = q.eq('fascia_id', Number(fascia))
    if (categoria) q = q.eq('categoria_id', Number(categoria))
    const [s, c, p] = await Promise.all([q, supabase.from('categorie_segnalazione').select('*').order('ordine'), supabase.from('profili').select('*')])
    if (s.error) setErrore(messaggioErrore(s.error))
    setLista((s.data as Segnalazione[]) ?? [])
    setCategorie((c.data as Categoria[]) ?? [])
    setAutori(new Map(((p.data as Profilo[]) ?? []).map((x) => [x.id, x])))
  }, [stato, fascia, categoria])
  useEffect(() => { carica() }, [carica])

  async function aggiorna(s: Segnalazione, gestita: boolean) {
    const { error } = await supabase.from('segnalazioni').update({
      stato: gestita ? 'gestita' : 'nuova',
      nota_coordinatore: (note[s.id] ?? s.nota_coordinatore ?? '').trim() || null,
      gestita_il: gestita ? new Date().toISOString() : null,
    }).eq('id', s.id)
    if (error) return setErrore(messaggioErrore(error))
    window.dispatchEvent(new Event('avvisi-letti')) // aggiorna il contatore in alto
    carica()
  }

  const nomeAutore = (id: string) => { const a = autori.get(id); return a ? `${a.nome} ${a.cognome}${a.tipo === 'volontario' ? ' (vol.)' : ''}` : '—' }
  const nomeCat = (id: number) => categorie.find((c) => c.id === id)?.nome ?? ''

  function esporta() {
    scaricaCsv('segnalazioni.csv', [
      ['Data', 'Categoria', 'Gravità', 'Fascia', 'Sede', 'Squadra', 'Testo', 'Autore', 'Stato', 'Nota coordinatore'],
      ...(lista ?? []).map((s) => [dataIt(s.giorno), nomeCat(s.categoria_id), GRAVITA[s.gravita], fasce.find((f) => f.id === s.fascia_id)?.nome, s.sede, s.squadra, s.testo, nomeAutore(s.autore_id), s.stato, s.nota_coordinatore]),
    ])
  }

  return (
    <>
      <h1>Segnalazioni</h1>
      <div className="fila-pulsanti">
        <div className="campo" style={{ flex: 1, minWidth: 120 }}>
          <label htmlFor="gs-stato">Stato</label>
          <select id="gs-stato" value={stato} onChange={(e) => setStato(e.target.value as typeof stato)}>
            <option value="nuova">Nuove</option><option value="gestita">Gestite</option><option value="">Tutte</option>
          </select>
        </div>
        <div className="campo" style={{ flex: 1, minWidth: 140 }}>
          <label htmlFor="gs-fascia">Fascia</label>
          <select id="gs-fascia" value={fascia} onChange={(e) => setFascia(e.target.value)}>
            <option value="">Tutte</option>
            {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
        </div>
        <div className="campo" style={{ flex: 1, minWidth: 140 }}>
          <label htmlFor="gs-cat">Categoria</label>
          <select id="gs-cat" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Tutte</option>
            {categorie.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
      </div>
      <div className="riga" style={{ marginBottom: 12 }}>
        <span className="cresce sotto">{lista?.length ?? 0} segnalazioni</span>
        <button className="pulsante secondario piccolo" onClick={esporta} disabled={!lista?.length}><Download size={18} aria-hidden /> CSV</button>
      </div>
      <Messaggio tipo="errore">{errore}</Messaggio>
      {!lista ? <Caricamento /> : lista.length === 0 ? <div className="scheda vuoto">Nessuna segnalazione.</div> : lista.map((s) => (
        <article key={s.id} className="scheda" style={s.gravita === 'urgente' && s.stato === 'nuova' ? { borderColor: 'var(--urgente)', borderWidth: 2 } : undefined}>
          <div className="riga" style={{ flexWrap: 'wrap', gap: 8 }}>
            <strong className="cresce">{nomeCat(s.categoria_id)}</strong>
            <span className={`badge ${s.gravita === 'urgente' ? 'urgente' : s.gravita === 'attenzione' ? 'attenzione' : 'neutro'}`}>{GRAVITA[s.gravita]}</span>
            {s.stato === 'gestita' && <span className="badge ok">Gestita</span>}
          </div>
          <p className="sotto" style={{ textTransform: 'capitalize', margin: '4px 0' }}>{dataEstesa(s.giorno)} · {nomeAutore(s.autore_id)}</p>
          <div className="fila-pulsanti" style={{ marginBottom: 8 }}>
            {s.fascia_id && <BadgeFascia fascia={fasce.find((f) => f.id === s.fascia_id)} />}
            {s.sede && <span className="badge neutro">{SEDI[s.sede]}</span>}
            {s.squadra && <span className="badge neutro">{s.squadra}</span>}
          </div>
          <p style={{ whiteSpace: 'pre-line' }}>{s.testo}</p>
          <div className="campo" style={{ marginBottom: 8 }}>
            <label htmlFor={`nota-${s.id}`}>Nota del coordinatore</label>
            <textarea id={`nota-${s.id}`} style={{ minHeight: 60 }} value={note[s.id] ?? s.nota_coordinatore ?? ''} onChange={(e) => setNote({ ...note, [s.id]: e.target.value })} />
          </div>
          <div className="fila-pulsanti">
            {s.stato === 'nuova'
              ? <button className="pulsante piccolo" onClick={() => aggiorna(s, true)}>Segna come gestita</button>
              : <><button className="pulsante secondario piccolo" onClick={() => aggiorna(s, true)}>Salva nota</button><button className="pulsante leggero piccolo" onClick={() => aggiorna(s, false)}>Riapri</button></>}
            {s.gestita_il && <span className="sotto">Gestita il {dataOra(s.gestita_il)}</span>}
          </div>
        </article>
      ))}
    </>
  )
}
