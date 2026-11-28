import { Search } from 'lucide-react'
import { FASCE_ETA } from '../lib/archivi'

/** Ricerca, età e un filtro a tendina, uguali nei tre archivi */
export default function FiltriArchivio({ q, onQ, eta, onEta, filtri }: {
  q?: string; onQ?: (q: string) => void; eta: string; onEta: (e: string) => void
  filtri: { id: string; etichetta: string; valore: string; onCambia: (v: string) => void; opzioni: { valore: string; nome: string }[] }[]
}) {
  return (
    <div className="scheda filtri-archivio">
      {onQ && (
        <div className="campo cerca">
          <Search size={18} aria-hidden />
          <input type="search" aria-label="Cerca" placeholder="Cerca per nome o parola…" value={q} onChange={(e) => onQ(e.target.value)} />
        </div>
      )}
      <div className="fila-pulsanti" role="group" aria-label="Età">
        {FASCE_ETA.map((f) => (
          <button key={f.id} type="button" aria-pressed={eta === f.id} className={`pulsante piccolo ${eta === f.id ? '' : 'leggero'}`} onClick={() => onEta(f.id)}>{f.nome}</button>
        ))}
      </div>
      {filtri.length > 0 && (
        <div className="fila-pulsanti" style={{ marginTop: 10 }}>
          {filtri.map((f) => (
            <select key={f.id} aria-label={f.etichetta} value={f.valore} onChange={(e) => f.onCambia(e.target.value)} className="filtro-select">
              <option value="">{f.etichetta}: tutti</option>
              {f.opzioni.map((o) => <option key={o.valore} value={o.valore}>{o.nome}</option>)}
            </select>
          ))}
        </div>
      )}
    </div>
  )
}
