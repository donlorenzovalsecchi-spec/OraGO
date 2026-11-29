import { useState } from 'react'
import { Plus, Trash2, Users } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import type { Aggiunta, NuovaAggiunta } from '../lib/aggiunte'

const campo = { width: '100%', minWidth: 0, minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)', font: 'inherit' } as const

/**
 * «Aggiunti da voi»: elenco e modulo per aggiungere criteri, carte, parole o gesti a un gioco.
 * Si salvano nel database e li vedono tutti; li toglie chi li ha scritti o il coordinatore.
 */
export default function AggiunteGioco({ titolo, lista, aggiungi, togli, errore, etichetta, esempio, categorie, etichettaCategoria = 'Categoria', livelli, vietate = false, simile = false, etichettaSimile = 'Parola simile per l\'infiltrato', esempioSimile = 'Es. lago', simileFacoltativo = false, mostra }: {
  titolo: string
  lista: Aggiunta[]
  aggiungi: (n: NuovaAggiunta) => Promise<boolean>
  togli: (id: string) => Promise<void>
  errore: string
  etichetta: string
  esempio: string
  categorie?: string[]
  etichettaCategoria?: string
  livelli?: Record<number, string>
  vietate?: boolean
  simile?: boolean
  etichettaSimile?: string
  esempioSimile?: string
  simileFacoltativo?: boolean
  mostra?: (a: Aggiunta) => string
}) {
  const { profilo, isCoordinatore } = useSessione()
  const [testo, setTesto] = useState('')
  const [categoria, setCategoria] = useState(categorie?.[0] ?? '')
  const [livello, setLivello] = useState(2)
  const [parole, setParole] = useState(['', '', '', '', ''])
  const [altra, setAltra] = useState('')
  const [invio, setInvio] = useState(false)

  const pulite = parole.map((p) => p.trim()).filter(Boolean)
  const pronto = testo.trim().length >= 2 && (!vietate || pulite.length >= 3) && (!simile || simileFacoltativo || altra.trim().length > 0)

  async function invia(e: React.FormEvent) {
    e.preventDefault()
    if (!pronto || invio) return
    setInvio(true)
    const ok = await aggiungi({
      testo: testo.trim(),
      ...(categorie ? { categoria } : {}),
      ...(livelli ? { livello: livello as 1 | 2 | 3 } : {}),
      ...(vietate ? { vietate: pulite } : {}),
      ...(simile && altra.trim() ? { simile: altra.trim() } : {}),
    })
    setInvio(false)
    if (ok) { setTesto(''); setParole(['', '', '', '', '']); setAltra('') }
  }

  return (
    <details className="scheda">
      <summary><strong>{titolo}</strong> <span className="sotto">({lista.length})</span></summary>
      <p className="sotto">Quello che aggiungi resta salvato e lo trovano tutti gli animatori, anche nelle partite dei prossimi giorni.</p>
      {lista.length > 0 && (
        <ul className="lista">
          {lista.map((a) => (
            <li key={a.id} className="riga">
              <span className="cresce">
                {mostra ? mostra(a) : a.testo}
                {(a.categoria || a.livello) && <span className="sotto" style={{ display: 'block' }}>{[a.categoria, a.livello && livelli?.[a.livello]].filter(Boolean).join(' · ')}</span>}
              </span>
              {(isCoordinatore || (profilo && a.autore_id === profilo.id)) && (
                <button className="icona-btn" aria-label={`Togli: ${a.testo}`} onClick={() => togli(a.id)}><Trash2 size={18} /></button>
              )}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={invia} style={{ display: 'grid', gap: 8, marginTop: 8 }}>
        <label className="sotto">{etichetta}
          <input value={testo} onChange={(e) => setTesto(e.target.value)} maxLength={300} placeholder={esempio} style={campo} />
        </label>
        {simile && (
          <label className="sotto">{etichettaSimile}{simileFacoltativo ? ' (facoltativo)' : ''}
            <input value={altra} onChange={(e) => setAltra(e.target.value)} maxLength={200} placeholder={esempioSimile} style={campo} />
          </label>
        )}
        {vietate && (
          <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 6 }}>
            <legend className="sotto" style={{ marginBottom: 4 }}>Parole vietate (almeno 3, meglio 5)</legend>
            {parole.map((p, i) => (
              <input key={i} aria-label={`Parola vietata ${i + 1}`} value={p} maxLength={40} style={campo}
                onChange={(e) => setParole(parole.map((x, j) => (j === i ? e.target.value : x)))} />
            ))}
          </fieldset>
        )}
        {categorie && (
          <label className="sotto">{etichettaCategoria}
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)} style={campo}>
              {categorie.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        )}
        {livelli && (
          <label className="sotto">Difficoltà
            <select value={livello} onChange={(e) => setLivello(Number(e.target.value))} style={campo}>
              {Object.entries(livelli).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        )}
        {errore && <p role="alert" style={{ color: 'var(--urgente)', margin: 0 }}>{errore}</p>}
        <button className="pulsante" disabled={!pronto || invio}><Plus size={18} aria-hidden /> {invio ? 'Salvo…' : 'Aggiungi per tutti'}</button>
      </form>
      {lista.length === 0 && <p className="sotto riga" style={{ gap: 6, marginBottom: 0 }}><Users size={16} aria-hidden /> Ancora nessuna aggiunta: inizia tu!</p>}
    </details>
  )
}
