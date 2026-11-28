import { Hourglass } from 'lucide-react'

export default function InArrivo({ titolo, fase }: { titolo: string; fase: string }) {
  return (
    <>
      <h1>{titolo}</h1>
      <div className="scheda vuoto">
        <Hourglass size={36} aria-hidden style={{ margin: '0 auto 8px' }} />
        <p>Questa sezione è in preparazione e sarà disponibile da {fase}.</p>
      </div>
    </>
  )
}
