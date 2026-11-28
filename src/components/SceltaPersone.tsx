import { useMemo, useState } from 'react'
import type { Fascia, Profilo } from '../lib/tipi'

/** Elenco con ricerca per scegliere più persone */
export default function SceltaPersone({ persone, fasce, scelte, onCambia }: {
  persone: Profilo[]; fasce: Fascia[]; scelte: Set<string>; onCambia: (s: Set<string>) => void
}) {
  const [cerca, setCerca] = useState('')
  const [fascia, setFascia] = useState('')
  const filtrate = useMemo(() => {
    const q = cerca.trim().toLowerCase()
    return persone.filter((p) => (!q || `${p.nome} ${p.cognome}`.toLowerCase().includes(q)) && (!fascia || String(p.fascia_id) === fascia))
  }, [persone, cerca, fascia])
  const cambia = (id: string) => {
    const n = new Set(scelte)
    if (n.has(id)) n.delete(id)
    else n.add(id)
    onCambia(n)
  }
  return (
    <div className="campo">
      <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>Persone ({scelte.size} scelte)</span>
      <div className="fila-pulsanti">
        <input aria-label="Cerca persona" placeholder="Cerca…" value={cerca} onChange={(e) => setCerca(e.target.value)} style={{ flex: 2, minHeight: 44, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }} />
        <select aria-label="Fascia" value={fascia} onChange={(e) => setFascia(e.target.value)} style={{ flex: 1, minHeight: 44, borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)' }}>
          <option value="">Tutte</option>
          {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
        </select>
      </div>
      <div style={{ maxHeight: 260, overflowY: 'auto', border: '1.5px solid var(--bordo)', borderRadius: 10, padding: '4px 12px' }}>
        {filtrate.map((p) => (
          <label key={p.id} className="riga" style={{ minHeight: 44 }}>
            <input type="checkbox" checked={scelte.has(p.id)} onChange={() => cambia(p.id)} style={{ width: 20, height: 20 }} />
            <span className="cresce">{p.cognome} {p.nome}</span>
            <span className="sotto">{p.tipo === 'volontario' ? 'vol.' : ''}</span>
          </label>
        ))}
        {filtrate.length === 0 && <p className="sotto">Nessuna persona.</p>}
      </div>
    </div>
  )
}
