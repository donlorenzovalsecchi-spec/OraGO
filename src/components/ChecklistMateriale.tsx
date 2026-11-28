import { useEffect, useState } from 'react'
import { RotateCcw } from 'lucide-react'

/** Divide il testo del materiale in voci: una per riga, oppure separate da virgola o punto e virgola */
export function vociMateriale(testo: string | null | undefined): string[] {
  if (!testo) return []
  const righe = testo.split('\n').map((x) => x.replace(/^\s*[-•*·]\s*/, '').trim()).filter(Boolean)
  const voci = righe.length > 1 ? righe : righe.flatMap((r) => r.split(/[;,]/))
  return voci.map((x) => x.trim().replace(/\.$/, '')).filter(Boolean).map((x) => x[0].toUpperCase() + x.slice(1))
}

const chiave = (id: string) => `orago.materiale.${id}`

/** Materiale di un gioco come lista da spuntare mentre lo si prepara. Le spunte restano su questo telefono. */
export default function ChecklistMateriale({ id, testo }: { id: string; testo: string | null | undefined }) {
  const voci = vociMateriale(testo)
  const [fatte, setFatte] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(chiave(id)) ?? '[]') } catch { return [] }
  })
  useEffect(() => {
    try { if (fatte.length) localStorage.setItem(chiave(id), JSON.stringify(fatte)); else localStorage.removeItem(chiave(id)) } catch { /* niente */ }
  }, [id, fatte])
  if (!voci.length) return null
  const pronte = voci.filter((v) => fatte.includes(v)).length
  const cambia = (v: string) => setFatte((f) => (f.includes(v) ? f.filter((x) => x !== v) : [...f, v]))
  return (
    <div>
      <p className="sotto" style={{ marginBottom: 2 }}>Materiale · {pronte}/{voci.length} pronto</p>
      <ul className="checklist-materiale">
        {voci.map((v) => (
          <li key={v} className={fatte.includes(v) ? 'fatto' : ''}>
            <label><input type="checkbox" checked={fatte.includes(v)} onChange={() => cambia(v)} /><span>{v}</span></label>
          </li>
        ))}
      </ul>
      {pronte > 0 && <button type="button" className="pulsante leggero piccolo" onClick={() => setFatte([])}><RotateCcw size={16} aria-hidden /> Togli le spunte</button>}
    </div>
  )
}
