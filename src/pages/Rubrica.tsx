import { useEffect, useState } from 'react'
import { MessageCircle, Phone } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { messaggioErrore } from '../lib/errori'
import { linkChiama, linkWhatsApp } from '../lib/telefono'
import type { Ambito, VoceRubrica } from '../lib/tipi'
import { Avatar, Caricamento, Messaggio } from '../components/Comuni'

export default function Rubrica() {
  const [ambiti, setAmbiti] = useState<Ambito[] | null>(null)
  const [voci, setVoci] = useState<VoceRubrica[]>([])
  const [errore, setErrore] = useState('')

  useEffect(() => {
    Promise.all([
      supabase.from('ambiti_rubrica').select('*').eq('attivo', true).order('ordine'),
      supabase.rpc('rubrica_elenco', undefined, { get: true }),
    ]).then(([a, v]) => {
      if (a.error || v.error) setErrore(messaggioErrore(a.error ?? v.error))
      setAmbiti((a.data as Ambito[]) ?? [])
      setVoci((v.data as VoceRubrica[]) ?? [])
    })
  }, [])

  if (!ambiti) return <Caricamento />
  const conVoci = ambiti.filter((a) => voci.some((v) => v.ambito_id === a.id))

  return (
    <>
      <h1>Rubrica</h1>
      <p className="sotto">I responsabili da contattare per ogni ambito.</p>
      <Messaggio tipo="errore">{errore}</Messaggio>
      {conVoci.length === 0 && <div className="scheda vuoto">La rubrica è ancora vuota.</div>}
      {conVoci.map((a) => (
        <section key={a.id} className="scheda">
          <h2>{a.nome}</h2>
          <ul className="lista">
            {voci.filter((v) => v.ambito_id === a.id).map((v) => (
              <li key={v.id} className="riga">
                <Avatar path={v.foto_path} nome={v.nome} />
                <div className="cresce">
                  <div style={{ fontWeight: 700 }}>{v.nome}</div>
                  {v.ruolo && <div className="sotto">{v.ruolo}</div>}
                </div>
                {v.telefono && (
                  <>
                    <a className="icona-btn" href={linkChiama(v.telefono)} aria-label={`Chiama ${v.nome}`}>
                      <Phone size={22} />
                    </a>
                    <a className="icona-btn" href={linkWhatsApp(v.telefono)} target="_blank" rel="noreferrer" aria-label={`WhatsApp a ${v.nome}`}>
                      <MessageCircle size={22} />
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
