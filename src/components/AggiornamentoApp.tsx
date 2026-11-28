import { useRegisterSW } from 'virtual:pwa-register/react'

/** Avvisa quando è disponibile una nuova versione dell'app */
export default function AggiornamentoApp() {
  const {
    needRefresh: [daAggiornare, setDaAggiornare],
    updateServiceWorker,
  } = useRegisterSW()
  if (!daAggiornare) return null
  return (
    <div className="scheda promemoria riga non-stampare" role="status">
      <span className="cresce">È disponibile una nuova versione dell'app.</span>
      <button className="pulsante piccolo" onClick={() => updateServiceWorker(true)}>
        Aggiorna
      </button>
      <button className="pulsante leggero piccolo" onClick={() => setDaAggiornare(false)}>
        Dopo
      </button>
    </div>
  )
}
