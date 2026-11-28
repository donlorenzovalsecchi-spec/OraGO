import type { Fascia, Programma } from '../lib/tipi'
import { ora } from '../lib/date'
import { BadgeFascia } from './Comuni'

export default function ElencoAttivita({ righe, fasce, mostraFascia }: { righe: Programma[]; fasce: Fascia[]; mostraFascia?: boolean }) {
  if (righe.length === 0) return <p className="vuoto">Nessuna attività inserita per questo giorno.</p>
  return (
    <div>
      {righe.map((r) => (
        <div key={r.id} className="attivita">
          <div className="ora">
            {ora(r.ora_inizio)}
            {r.ora_fine && <div className="sotto">{ora(r.ora_fine)}</div>}
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>{r.attivita}</div>
            {r.luogo && <div className="sotto">{r.luogo}</div>}
            {r.note && <div style={{ fontSize: '0.92rem', marginTop: 4 }}>{r.note}</div>}
            {mostraFascia && r.fascia_id && (
              <div style={{ marginTop: 6 }}>
                <BadgeFascia fascia={fasce.find((f) => f.id === r.fascia_id)} />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
