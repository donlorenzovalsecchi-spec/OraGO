import { useEffect, useState, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import type { Fascia } from '../lib/tipi'
import { urlFoto } from '../lib/foto'

export function Caricamento({ testo = 'Caricamento…' }: { testo?: string }) {
  return (
    <div className="caricamento" role="status">
      <Loader2 className="gira" aria-hidden /> <span style={{ marginLeft: 8 }}>{testo}</span>
    </div>
  )
}

export function BadgeFascia({ fascia }: { fascia?: Fascia | null }) {
  if (!fascia) return <span className="badge neutro">Tutte le fasce</span>
  return (
    <span className="badge" style={{ background: fascia.colore }}>
      {fascia.nome}
    </span>
  )
}

export function Avatar({ path, nome, grande, versione }: { path: string | null; nome: string; grande?: boolean; versione?: string }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let vivo = true
    urlFoto(path, versione).then((u) => vivo && setUrl(u))
    return () => {
      vivo = false
    }
  }, [path, versione])
  const iniziali = nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
  const cls = 'avatar' + (grande ? ' grande' : '')
  return url ? <img className={cls} src={url} alt="" /> : <span className={cls} aria-hidden>{iniziali}</span>
}

export function Messaggio({ tipo, children }: { tipo: 'errore' | 'ok' | 'info'; children: ReactNode }) {
  if (!children) return null
  return (
    <div className={`avviso ${tipo}`} role={tipo === 'errore' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}

export function Dialogo({ titolo, onChiudi, children }: { titolo: string; onChiudi: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onChiudi()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onChiudi])
  return (
    <div className="dialogo-sfondo" onClick={onChiudi}>
      <div className="dialogo" role="dialog" aria-modal="true" aria-label={titolo} onClick={(e) => e.stopPropagation()}>
        <h2>{titolo}</h2>
        {children}
      </div>
    </div>
  )
}

export function Logo({ altezza = 32, completo = false }: { altezza?: number; completo?: boolean }) {
  const base = import.meta.env.BASE_URL
  const nome = completo ? 'logo-completo' : 'simbolo'
  return (
    <>
      <img className="logo-chiaro" src={`${base}brand/${nome}-nero.png`} alt="Pastorale Giovanile – Decanato di Luino" style={{ height: altezza, width: 'auto' }} />
      <img className="logo-scuro" src={`${base}brand/${nome}-bianco.png`} alt="" aria-hidden style={{ height: altezza, width: 'auto' }} />
    </>
  )
}
