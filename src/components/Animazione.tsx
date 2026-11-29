import { useState, type ReactNode } from 'react'
import { ArrowRight, Eye, EyeOff, Minus, Plus } from 'lucide-react'

/** Pulsante «tieni premuto per sbirciare»: mostra il segreto solo finché il dito resta giù */
export function Sbircia({ children, etichetta = 'Tieni premuto per sbirciare' }: { children: ReactNode; etichetta?: string }) {
  const [vedi, setVedi] = useState(false)
  return (
    <>
      {vedi ? <div className="criterio-testo">{children}</div> : <p className="criterio-testo coperto" aria-label="Nascosto"><EyeOff size={36} aria-hidden /> Nascosto</p>}
      <button type="button" className="pulsante leggero piccolo" style={{ touchAction: 'none', userSelect: 'none' }}
        onPointerDown={() => setVedi(true)} onPointerUp={() => setVedi(false)} onPointerLeave={() => setVedi(false)} onPointerCancel={() => setVedi(false)}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setVedi(true)} onKeyUp={() => setVedi(false)}>
        <Eye size={18} aria-hidden /> {etichetta}
      </button>
    </>
  )
}

/** Numero con meno e più */
export function Contatore({ etichetta, valore, min, max, onCambia, aiuto }: {
  etichetta: string; valore: number; min: number; max: number; onCambia: (n: number) => void; aiuto?: string
}) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div className="riga" style={{ justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 600 }}>{etichetta}</span>
        <div className="riga" style={{ gap: 8 }}>
          <button type="button" className="icona-btn" aria-label={`${etichetta}: uno in meno`} disabled={valore <= min} onClick={() => onCambia(valore - 1)}><Minus size={20} /></button>
          <strong className="numero-grande" aria-live="polite">{valore}</strong>
          <button type="button" className="icona-btn" aria-label={`${etichetta}: uno in più`} disabled={valore >= max} onClick={() => onCambia(valore + 1)}><Plus size={20} /></button>
        </div>
      </div>
      {aiuto && <p className="sotto" style={{ margin: '4px 0 0' }}>{aiuto}</p>}
    </div>
  )
}

/** Nomi dei giocatori facoltativi: uno per riga, altrimenti «Giocatore 1, 2…» */
export function NomiGiocatori({ nomi, onCambia }: { nomi: string; onCambia: (s: string) => void }) {
  return (
    <details>
      <summary className="sotto">Scrivi i nomi (facoltativo)</summary>
      <textarea aria-label="Nomi dei giocatori, uno per riga" rows={5} value={nomi} onChange={(e) => onCambia(e.target.value)}
        placeholder={'Un nome per riga, nell\'ordine in cui siete seduti'}
        style={{ width: '100%', marginTop: 8, padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--bordo)', background: 'var(--superficie)', font: 'inherit' }} />
    </details>
  )
}

export function elencoNomi(testo: string, n: number): string[] {
  const scritti = testo.split('\n').map((x) => x.trim()).filter(Boolean)
  return Array.from({ length: n }, (_, i) => scritti[i] ?? `Giocatore ${i + 1}`)
}

/** Passa il telefono: ognuno, a turno, vede il suo segreto e lo nasconde prima di passarlo */
export function PassaTelefono({ nomi, segreto, onFine, fine = 'Tutti hanno visto: inizia' }: {
  nomi: string[]; segreto: (i: number) => ReactNode; onFine: () => void; fine?: string
}) {
  const [i, setI] = useState(0)
  const [visto, setVisto] = useState(false)
  const ultimo = i === nomi.length - 1
  return (
    <>
      <p className="sotto" style={{ textAlign: 'center' }}>{i + 1} di {nomi.length}</p>
      <section className="scheda criterio-segreto" aria-live="polite">
        {!visto ? (
          <>
            <p className="sotto" style={{ marginTop: 0 }}>Passa il telefono a</p>
            <p className="criterio-testo">{nomi[i]}</p>
            <p className="sotto">Guarda solo tu, senza farlo vedere agli altri.</p>
            <button className="pulsante pieno lancia" onClick={() => { setVisto(true); navigator.vibrate?.(30) }}><Eye size={22} aria-hidden /> Sono {nomi[i]}: fammi vedere</button>
          </>
        ) : (
          <>
            {segreto(i)}
            <button className="pulsante pieno lancia" onClick={() => { setVisto(false); if (ultimo) onFine(); else setI(i + 1) }}>
              <EyeOff size={22} aria-hidden /> {ultimo ? 'Nascondi e chiudi' : 'Nascondi e passa'} <ArrowRight size={20} aria-hidden />
            </button>
          </>
        )}
      </section>
      {!visto && ultimo && i > 0 && <p className="sotto" style={{ textAlign: 'center' }}>Dopo l'ultimo: {fine.toLowerCase()}.</p>}
    </>
  )
}

/** Scelta multipla a pulsanti (categorie, ruoli…) */
export function Chips<T extends string>({ opzioni, scelte, onCambia, etichetta = (o: T) => o }: {
  opzioni: T[]; scelte: T[]; onCambia: (l: T[]) => void; etichetta?: (o: T) => string
}) {
  return (
    <div className="fila-pulsanti">
      {opzioni.map((o) => {
        const si = scelte.includes(o)
        return <button key={o} type="button" aria-pressed={si} className={`pulsante piccolo ${si ? '' : 'leggero'}`}
          onClick={() => onCambia(si ? scelte.filter((x) => x !== o) : [...scelte, o])}>{etichetta(o)}</button>
      })}
    </div>
  )
}
