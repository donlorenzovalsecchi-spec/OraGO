import { Minus, Plus } from 'lucide-react'
import type { SquadraStrumento } from '../lib/strumenti'

/** Quante squadre (1 = uso singolo) e i loro nomi, per cronometro, timer e segnapunti */
export default function SceltaSquadre({ squadre, onCambia, min = 1, max = 8, etichetta = 'Quanti' }: {
  squadre: SquadraStrumento[]; onCambia: (n: number) => void; min?: number; max?: number; etichetta?: string
}) {
  const n = squadre.length
  return (
    <div className="riga" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
      <span style={{ fontWeight: 600 }}>{etichetta}: {n === 1 ? 'uno solo' : `${n} squadre`}</span>
      <div className="fila-pulsanti">
        <button type="button" className="icona-btn" aria-label="Uno in meno" disabled={n <= min} onClick={() => onCambia(n - 1)}><Minus size={20} /></button>
        <button type="button" className="icona-btn" aria-label="Uno in più" disabled={n >= max} onClick={() => onCambia(n + 1)}><Plus size={20} /></button>
      </div>
    </div>
  )
}

/** Nome della squadra modificabile, con il pallino del colore */
export function NomeSquadra({ squadra, onNome }: { squadra: SquadraStrumento; onNome: (nome: string) => void }) {
  return (
    <span className="riga" style={{ gap: 8, minWidth: 0, flex: 1 }}>
      <span className="pallino" style={{ background: squadra.colore }} aria-hidden />
      <input aria-label="Nome" value={squadra.nome} maxLength={20} onChange={(e) => onNome(e.target.value)}
        className="nome-strumento" />
    </span>
  )
}
