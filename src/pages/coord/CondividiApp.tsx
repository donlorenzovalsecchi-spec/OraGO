import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Copy, Download, Printer } from 'lucide-react'
import { Logo, Messaggio } from '../../components/Comuni'

/** Indirizzo pubblico dell'app, senza la parte dopo # */
const indirizzoApp = () => `${window.location.origin}${window.location.pathname}`

/** QR code e locandina da stampare per l'incontro di preparazione */
export default function CondividiApp() {
  const url = indirizzoApp()
  const [qr, setQr] = useState('')
  const [copiato, setCopiato] = useState(false)

  useEffect(() => {
    QRCode.toDataURL(url, { width: 1024, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#000000', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''))
  }, [url])

  async function copia() {
    try {
      await navigator.clipboard.writeText(url)
      setCopiato(true)
      setTimeout(() => setCopiato(false), 2500)
    } catch { /* appunti non disponibili */ }
  }

  return (
    <>
      <div className="non-stampare">
        <h1>Condividi l'app</h1>
        <p>Mostra il QR code all'incontro di preparazione oppure stampa la locandina: chi lo inquadra apre l'app e la installa sul telefono.</p>
        <div className="fila-pulsanti" style={{ marginBottom: 16 }}>
          <button className="pulsante" onClick={() => window.print()}><Printer size={20} aria-hidden /> Stampa la locandina</button>
          {qr && <a className="pulsante secondario" href={qr} download="orago-qr.png"><Download size={20} aria-hidden /> Scarica il QR</a>}
          <button className="pulsante leggero" onClick={copia}><Copy size={20} aria-hidden /> {copiato ? 'Copiato!' : 'Copia il link'}</button>
        </div>
        {copiato && <Messaggio tipo="ok">Link copiato: incollalo nel gruppo WhatsApp degli animatori.</Messaggio>}
      </div>

      <article className="scheda locandina">
        <div className="locandina-logo"><Logo completo altezza={72} /></div>
        <h2 className="locandina-titolo">OraGO</h2>
        <p className="locandina-sotto">L'app degli animatori e dei volontari<br />Oratorio Estivo 2027</p>
        {qr && <img className="locandina-qr" src={qr} alt={`QR code dell'app: ${url}`} />}
        <p className="locandina-url">{url}</p>
        <ol className="locandina-passi">
          <li><strong>Inquadra il QR</strong> con la fotocamera del telefono e apri il link.</li>
          <li><strong>Entra con la tua email</strong>: ti arriva un codice di 6 cifre da scrivere nell'app.</li>
          <li><strong>Aggiungila alla schermata Home</strong>.<br />
            iPhone (Safari): tasto Condividi › "Aggiungi alla schermata Home".<br />
            Android (Chrome): menu ⋮ › "Installa app".</li>
          <li><strong>Attiva le notifiche</strong> dalla pagina Oggi o dal Profilo.</li>
        </ol>
      </article>
    </>
  )
}
