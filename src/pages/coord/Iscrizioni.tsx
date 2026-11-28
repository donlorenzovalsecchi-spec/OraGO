import { useEffect, useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { dataIt, scaricaCsv } from '../../lib/esporta'
import { eta, riassuntoDisp } from '../../lib/iscrizione'
import { TAGLIE, type Anagrafica, type Disponibilita, type Profilo } from '../../lib/tipi'
import { Avatar, BadgeFascia, Caricamento, Dialogo, FotoIngrandibile, Messaggio } from '../../components/Comuni'
import NoteAnimatore from '../../components/NoteAnimatore'

/** Chi ha completato l'iscrizione, dati di ciascuno, taglie ed export */
export default function Iscrizioni() {
  const { fasce, settimane, fasceOrarie } = useSessione()
  const [profili, setProfili] = useState<Profilo[] | null>(null)
  const [ana, setAna] = useState<Map<string, Anagrafica>>(new Map())
  const [disp, setDisp] = useState<Disponibilita[]>([])
  const [errore, setErrore] = useState('')
  const [fascia, setFascia] = useState('')
  const [stato, setStato] = useState('')
  const [aperto, setAperto] = useState<Profilo | null>(null)

  useEffect(() => {
    Promise.all([
      supabase.from('profili').select('*').eq('attivo', true).order('cognome'),
      supabase.from('anagrafiche').select('*'),
      supabase.from('disponibilita').select('profilo_id, settimana, fascia_oraria_id').limit(10000),
    ]).then(([p, a, d]) => {
      const err = p.error ?? a.error ?? d.error
      if (err) setErrore(messaggioErrore(err))
      setProfili((p.data as Profilo[]) ?? [])
      setAna(new Map(((a.data as Anagrafica[]) ?? []).map((x) => [x.profilo_id, x])))
      setDisp((d.data as Disponibilita[]) ?? [])
    })
  }, [])

  const filtrati = useMemo(() => (profili ?? []).filter((p) =>
    (!fascia || String(p.fascia_id) === fascia) && (!stato || (stato === 'si') === ana.has(p.id))), [profili, fascia, stato, ana])

  if (!profili) return <Caricamento />
  const fatte = filtrati.filter((p) => ana.has(p.id)).length
  const conta = (campo: 'taglia_maglia' | 'taglia_pantaloncini') =>
    TAGLIE.map((t) => `${t}: ${filtrati.filter((p) => ana.get(p.id)?.[campo] === t).length}`).join(' · ')
  const dispDi = (id: string) => disp.filter((d) => d.profilo_id === id)

  function esporta() {
    const intest = ['Cognome', 'Nome', 'Tipo', 'Fascia', 'Telefono', 'Data di nascita', 'Età', 'Residenza', 'Contatto emergenza', 'Telefono emergenza',
      'Scuola', 'Classe', 'Sport', 'Hobby', 'Strumento', 'Punti di forza', 'Fragilità', 'Note per i coordinatori', 'Maglia', 'Pantaloncini', 'Disponibilità', 'Iscrizione il']
    const righe = filtrati.map((p) => {
      const a = ana.get(p.id)
      return [p.cognome, p.nome, p.tipo, fasce.find((f) => f.id === p.fascia_id)?.nome ?? '', p.telefono,
        a ? dataIt(a.data_nascita) : '', a ? eta(a.data_nascita) : '', a?.residenza, a?.emergenza_nome, a?.emergenza_telefono,
        a?.scuola, a?.classe, a?.sport, a?.hobby, a?.strumento, a?.punti_forza, a?.fragilita, a?.note_coordinatori, a?.taglia_maglia, a?.taglia_pantaloncini,
        riassuntoDisp(dispDi(p.id), settimane, fasceOrarie), a ? dataIt(a.completata_il.slice(0, 10)) : 'non completata']
    })
    scaricaCsv('iscrizioni.csv', [intest, ...righe])
  }

  const a = aperto ? ana.get(aperto.id) : undefined
  return (
    <>
      <h1>Iscrizioni</h1>
      <p className="sotto">Tocca una persona per vedere i suoi dati e scrivere le note riservate dei coordinatori.</p>
      <Messaggio tipo="errore">{errore}</Messaggio>
      <div className="fila-pulsanti">
        <div className="campo" style={{ flex: 1, minWidth: 140 }}>
          <label htmlFor="is-fascia">Fascia</label>
          <select id="is-fascia" value={fascia} onChange={(e) => setFascia(e.target.value)}>
            <option value="">Tutte</option>{fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
        </div>
        <div className="campo" style={{ flex: 1, minWidth: 140 }}>
          <label htmlFor="is-stato">Stato</label>
          <select id="is-stato" value={stato} onChange={(e) => setStato(e.target.value)}>
            <option value="">Tutti</option><option value="si">Iscrizione fatta</option><option value="no">Da fare</option>
          </select>
        </div>
      </div>
      <div className="scheda">
        <p style={{ margin: 0 }}><strong>{fatte} su {filtrati.length}</strong> hanno completato l'iscrizione.</p>
        <p className="sotto" style={{ margin: '6px 0 0' }}>Maglie – {conta('taglia_maglia')}<br />Pantaloncini – {conta('taglia_pantaloncini')}</p>
        <button className="pulsante secondario piccolo" style={{ marginTop: 10 }} onClick={esporta}><Download size={18} aria-hidden /> Esporta CSV</button>
      </div>
      <ul className="lista scheda" style={{ padding: '4px var(--spazio)' }}>
        {filtrati.map((p) => (
          <li key={p.id}>
            <button className="riga" style={{ width: '100%', background: 'none', border: 0, padding: 0, textAlign: 'left', cursor: 'pointer' }} onClick={() => setAperto(p)}>
              <Avatar path={p.foto_path} nome={`${p.nome} ${p.cognome}`} />
              <span className="cresce"><strong>{p.cognome} {p.nome}</strong>
                <span className="sotto" style={{ display: 'block' }}>{fasce.find((f) => f.id === p.fascia_id)?.nome ?? (p.tipo === 'volontario' ? 'Volontario' : '')}</span></span>
              <span className={`badge ${ana.has(p.id) ? 'ok' : 'attenzione'}`}>{ana.has(p.id) ? 'Fatta' : 'Da fare'}</span>
            </button>
          </li>
        ))}
      </ul>

      {aperto && (
        <Dialogo titolo={`${aperto.nome} ${aperto.cognome}`} onChiudi={() => setAperto(null)}>
          <div className="riga" style={{ marginBottom: 12 }}>
            <FotoIngrandibile path={aperto.foto_path} nome={`${aperto.nome} ${aperto.cognome}`} />
            <BadgeFascia fascia={fasce.find((f) => f.id === aperto.fascia_id)} />
          </div>
          {!a ? <p>Non ha ancora completato l'iscrizione.</p> : (
            <ul className="lista">
              <li><div className="sotto">Nascita</div>{dataIt(a.data_nascita)} ({eta(a.data_nascita)} anni)</li>
              <li><div className="sotto">Residenza</div>{a.residenza}</li>
              <li><div className="sotto">Telefono</div>{aperto.telefono ? <a href={`tel:${aperto.telefono}`}>{aperto.telefono}</a> : '—'}</li>
              <li><div className="sotto">Emergenza</div>{a.emergenza_nome} · <a href={`tel:${a.emergenza_telefono}`}>{a.emergenza_telefono}</a></li>
              {(a.scuola || a.classe) && <li><div className="sotto">Scuola</div>{[a.scuola, a.classe].filter(Boolean).join(', ')}</li>}
              {a.sport && <li><div className="sotto">Sport</div>{a.sport}</li>}
              {a.hobby && <li><div className="sotto">Hobby</div>{a.hobby}</li>}
              {a.strumento && <li><div className="sotto">Strumento</div>{a.strumento}</li>}
              {a.punti_forza && <li><div className="sotto">Punti di forza</div>{a.punti_forza}</li>}
              {a.fragilita && <li><div className="sotto">Fragilità</div>{a.fragilita}</li>}
              {a.note_coordinatori && <li><div className="sotto">Per il don e i coordinatori</div>{a.note_coordinatori}</li>}
              <li><div className="sotto">Taglie</div>Maglia {a.taglia_maglia ?? '—'} · Pantaloncini {a.taglia_pantaloncini ?? '—'}</li>
              <li><div className="sotto">Disponibilità</div>{riassuntoDisp(dispDi(aperto.id), settimane, fasceOrarie)}</li>
            </ul>
          )}
          <NoteAnimatore profiloId={aperto.id} />
          <button className="pulsante leggero pieno" onClick={() => setAperto(null)}>Chiudi</button>
        </Dialogo>
      )}
    </>
  )
}
