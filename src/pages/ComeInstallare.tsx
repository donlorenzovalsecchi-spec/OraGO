import { Link } from 'react-router-dom'
import { Share, SquarePlus, MoreVertical, Download } from 'lucide-react'

export default function ComeInstallare() {
  return (
    <>
      <h1>Come installare l'app</h1>
      <p>Non serve nessuno store: l'app si aggiunge alla schermata Home direttamente dal browser. Così si apre a tutto schermo, resta collegata e funziona anche senza rete per programmi e rubrica.</p>

      <section className="scheda">
        <h2>iPhone (Safari)</h2>
        <ol className="pila" style={{ paddingLeft: 20 }}>
          <li>Apri il link dell'app con <strong>Safari</strong> (non con altri browser).</li>
          <li>Tocca il pulsante <strong>Condividi</strong> <Share size={18} aria-label="icona Condividi" style={{ verticalAlign: 'middle' }} /> in basso.</li>
          <li>Scorri e scegli <strong>Aggiungi alla schermata Home</strong> <SquarePlus size={18} aria-hidden style={{ verticalAlign: 'middle' }} />.</li>
          <li>Tocca <strong>Aggiungi</strong>, poi apri l'app dall'icona sulla Home e fai l'accesso da lì.</li>
        </ol>
        <p className="sotto">Le notifiche su iPhone funzionano solo con iOS 16.4 o successivo e con l'app aperta dalla schermata Home.</p>
      </section>

      <section className="scheda">
        <h2>Android (Chrome)</h2>
        <ol className="pila" style={{ paddingLeft: 20 }}>
          <li>Apri il link dell'app con <strong>Chrome</strong>.</li>
          <li>Tocca <strong>Installa app</strong> se compare il messaggio, oppure il menu <MoreVertical size={18} aria-label="icona menu" style={{ verticalAlign: 'middle' }} /> in alto a destra.</li>
          <li>Scegli <strong>Installa app</strong> <Download size={18} aria-hidden style={{ verticalAlign: 'middle' }} /> (o "Aggiungi a schermata Home") e conferma.</li>
        </ol>
      </section>

      <section className="scheda">
        <h2>Primo accesso</h2>
        <p>Scrivi la tua email e inserisci il codice di 6 cifre che ricevi. Se non arriva, controlla lo spam e segna il mittente "Oratorio Estivo 2027" come attendibile. Dopo il primo accesso resti collegato.</p>
      </section>
      <Link to="/">Torna all'app</Link>
    </>
  )
}
