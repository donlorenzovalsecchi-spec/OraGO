import { useEffect, useState } from 'react'
import { MapPin, Clock, Package, UserRound, Users } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { caricaLaboratori, giorniLab, orarioLab, type LaboratorioCompleto } from '../lib/organizzazione'
import { messaggioErrore } from '../lib/errori'
import { nomeCompleto } from '../lib/nomi'
import { SEDI, type NomeProfilo } from '../lib/tipi'
import { Caricamento, Messaggio } from '../components/Comuni'

export default function Laboratori() {
  const { profilo } = useSessione()
  const [dati, setDati] = useState<{ laboratori: LaboratorioCompleto[]; nomi: Map<string, NomeProfilo> } | null>(null)
  const [errore, setErrore] = useState('')

  useEffect(() => {
    caricaLaboratori(profilo?.id).then(setDati).catch((e) => setErrore(messaggioErrore(e)))
  }, [profilo?.id])

  if (!dati && !errore) return <Caricamento />
  return (
    <>
      <h1>Laboratori</h1>
      <Messaggio tipo="errore">{errore}</Messaggio>
      {dati?.laboratori.length === 0 && <div className="scheda vuoto">Nessun laboratorio ancora inserito.</div>}
      {dati?.laboratori.map((l) => (
        <section key={l.id} className={`scheda ${l.mio ? 'evidenza' : ''}`}>
          <div className="riga" style={{ alignItems: 'flex-start' }}>
            <h2 className="cresce">{l.nome}</h2>
            {l.mio && <span className="etichetta">Il mio</span>}
          </div>
          <ul className="lista">
            <li className="riga"><Clock size={18} aria-hidden /> <span>{giorniLab(l.giorni)}{orarioLab(l) && ` · ${orarioLab(l)}`}</span></li>
            <li className="riga"><MapPin size={18} aria-hidden /> <span>{SEDI[l.sede]}{l.luogo && ` · ${l.luogo}`}</span></li>
            {l.responsabile && <li className="riga"><UserRound size={18} aria-hidden /> <span>Responsabile: {l.responsabile}</span></li>}
            {l.animatori.length > 0 && (
              <li className="riga" style={{ alignItems: 'flex-start' }}><Users size={18} aria-hidden style={{ marginTop: 3 }} />
                <span>{l.animatori.map((id) => nomeCompleto(dati.nomi.get(id))).sort().join(', ')}</span></li>
            )}
            {l.materiale && <li className="riga" style={{ alignItems: 'flex-start' }}><Package size={18} aria-hidden style={{ marginTop: 3 }} /> <span style={{ whiteSpace: 'pre-line' }}>{l.materiale}</span></li>}
          </ul>
        </section>
      ))}
    </>
  )
}
