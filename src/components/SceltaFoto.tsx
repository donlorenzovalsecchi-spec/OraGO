import { useRef } from 'react'
import { Camera, Image } from 'lucide-react'

/**
 * Due pulsanti per la foto: "Scatta foto" apre direttamente la fotocamera del telefono,
 * "Dalla galleria" apre le foto salvate. Sul computer entrambi aprono la scelta del file.
 */
export default function SceltaFoto({ onFoto, fotocamera = 'user', disabilitato, testoScatta = 'Scatta foto' }: {
  onFoto: (file: File) => void
  fotocamera?: 'user' | 'environment'
  disabilitato?: boolean
  testoScatta?: string
}) {
  const scatta = useRef<HTMLInputElement>(null)
  const galleria = useRef<HTMLInputElement>(null)
  const scelto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) onFoto(file)
  }
  return (
    <div className="fila-pulsanti" style={{ justifyContent: 'center' }}>
      <input ref={scatta} type="file" accept="image/*" capture={fotocamera} hidden onChange={scelto} />
      <input ref={galleria} type="file" accept="image/*" hidden onChange={scelto} />
      <button type="button" className="pulsante secondario" onClick={() => scatta.current?.click()} disabled={disabilitato}>
        <Camera size={20} aria-hidden /> {testoScatta}
      </button>
      <button type="button" className="pulsante leggero" onClick={() => galleria.current?.click()} disabled={disabilitato}>
        <Image size={20} aria-hidden /> Dalla galleria
      </button>
    </div>
  )
}
