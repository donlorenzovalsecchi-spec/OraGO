import type { Campo, Gioco, TipoGioco } from '../lib/tipi'
import { STATI_GIOCO, testoCompito } from '../lib/giochi'
import { ora } from '../lib/date'
import ChecklistMateriale from './ChecklistMateriale'

/** Dettagli di un gioco: tipo, campo, chi spiega, regole, vittoria, compiti, materiale */
export default function SchedaGioco({ gioco, tipi, campi, nomi, mostraStato }: {
  gioco: Gioco; tipi: TipoGioco[]; campi: Campo[]; nomi: Map<string, string>; mostraStato?: boolean
}) {
  const tipo = tipi.find((t) => t.id === gioco.tipo_gioco_id)
  const badge = gioco.stato === 'approvato' ? 'ok' : gioco.stato === 'rifiutato' ? 'urgente' : 'attenzione'
  return (
    <details className="gioco">
      <summary>
        <strong>{gioco.nome}</strong>
        <span className="sotto"> · {tipo?.nome}{gioco.ora_inizio && gioco.ora_fine ? ` · ${ora(gioco.ora_inizio)}–${ora(gioco.ora_fine)}` : ''}{gioco.campo_id ? ` · ${campi.find((c) => c.id === gioco.campo_id)?.nome ?? ''}` : ''}</span>
        {mostraStato && <span className={`badge ${badge}`} style={{ marginLeft: 8 }}>{STATI_GIOCO[gioco.stato]}</span>}
      </summary>
      <div className="gioco-corpo">
        {gioco.spiegatore_id && <p><span className="sotto">Spiega il gioco: </span>{nomi.get(gioco.spiegatore_id) ?? '—'}</p>}
        <p className="sotto" style={{ marginBottom: 2 }}>Regole</p>
        <p style={{ whiteSpace: 'pre-wrap' }}>{gioco.regole}</p>
        <p className="sotto" style={{ marginBottom: 2 }}>Come si vince</p>
        <p style={{ whiteSpace: 'pre-wrap' }}>{gioco.vittoria}</p>
        {gioco.compiti.length > 0 && (
          <>
            <p className="sotto" style={{ marginBottom: 2 }}>Compiti degli altri animatori</p>
            <ul style={{ marginTop: 0 }}>{gioco.compiti.map((c, i) => <li key={i}>{c.compito} ({testoCompito(c)})</li>)}</ul>
          </>
        )}
        <ChecklistMateriale id={`gioco-${gioco.id}`} testo={gioco.materiale} />
        {tipo && <p className="sotto">Punti: {tipo.punti.join(' · ')}</p>}
        {gioco.nota_coordinatore && <p className="avviso info" style={{ marginTop: 8 }}>Nota del coordinatore: {gioco.nota_coordinatore}</p>}
      </div>
    </details>
  )
}
