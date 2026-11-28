import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import SceltaFoto from '../../components/SceltaFoto'
import { Link } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { caricaFoto } from '../../lib/foto'
import { messaggioErrore } from '../../lib/errori'
import type { Profilo } from '../../lib/tipi'
import { Avatar, BadgeFascia, Caricamento, Dialogo, FotoIngrandibile, Messaggio } from '../../components/Comuni'

type Bozza = Omit<Profilo, 'id' | 'user_id' | 'foto_path'> & { id?: string; foto_path?: string | null }
const vuota: Bozza = { nome: '', cognome: '', codice_fiscale: '', email: '', telefono: '', tipo: 'animatore', fascia_id: null, ruolo: 'utente', attivo: true }

export default function Utenti() {
  const { fasce, profilo: io, ricarica: ricaricaMe } = useSessione()
  const [utenti, setUtenti] = useState<Profilo[] | null>(null)
  const [cerca, setCerca] = useState('')
  const [filtroFascia, setFiltroFascia] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [bozza, setBozza] = useState<Bozza | null>(null)
  const [errore, setErrore] = useState('')
  const [invio, setInvio] = useState(false)
  const [foto, setFoto] = useState<File | null>(null)

  const carica = useCallback(async () => {
    const { data, error } = await supabase.from('profili').select('*').order('cognome').order('nome')
    if (error) setErrore(messaggioErrore(error))
    setUtenti((data as Profilo[]) ?? [])
  }, [])
  useEffect(() => { carica() }, [carica])

  const filtrati = useMemo(() => {
    const q = cerca.trim().toLowerCase()
    return (utenti ?? []).filter((u) =>
      (!q || `${u.nome} ${u.cognome} ${u.email} ${u.codice_fiscale ?? ''}`.toLowerCase().includes(q)) &&
      (!filtroFascia || String(u.fascia_id) === filtroFascia) &&
      (!filtroTipo || (filtroTipo === 'coordinatore' ? u.ruolo === 'coordinatore' : u.tipo === filtroTipo)),
    )
  }, [utenti, cerca, filtroFascia, filtroTipo])

  async function salva(e: FormEvent) {
    e.preventDefault()
    if (!bozza) return
    setInvio(true)
    setErrore('')
    const { id, ...campi } = bozza
    const dati = { ...campi, codice_fiscale: campi.codice_fiscale || null, telefono: campi.telefono || null }
    const r = id
      ? await supabase.from('profili').update(dati).eq('id', id).select().single()
      : await supabase.from('profili').insert(dati).select().single()
    if (!r.error && foto) {
      try {
        const path = await caricaFoto(r.data.id, foto)
        await supabase.from('profili').update({ foto_path: path }).eq('id', r.data.id)
      } catch (err) {
        setErrore('Dati salvati, ma la foto non è stata caricata: ' + messaggioErrore(err))
      }
    }
    setInvio(false)
    if (r.error) return setErrore(messaggioErrore(r.error))
    setBozza(null)
    setFoto(null)
    await carica()
    if (id === io?.id) await ricaricaMe()
  }

  const set = <K extends keyof Bozza>(k: K, v: Bozza[K]) => setBozza((b) => (b ? { ...b, [k]: v } : b))
  if (!utenti) return <Caricamento />
  const attivi = utenti.filter((u) => u.attivo)

  return (
    <>
      <div className="riga" style={{ marginBottom: 8 }}>
        <h1 className="cresce" style={{ margin: 0 }}>Utenti</h1>
        <button className="pulsante piccolo" onClick={() => { setErrore(''); setFoto(null); setBozza({ ...vuota }) }}>
          <Plus size={18} aria-hidden /> Nuovo
        </button>
      </div>
      <p className="sotto">
        {attivi.length} attivi · {attivi.filter((u) => u.tipo === 'animatore').length} animatori · {attivi.filter((u) => u.tipo === 'volontario').length} volontari · {attivi.filter((u) => u.user_id).length} hanno già fatto l'accesso
      </p>
      <p><Link to="/coord/import">Importa da Excel o CSV</Link></p>
      <div className="campo">
        <label htmlFor="cerca" className="visually-hidden">Cerca</label>
        <div style={{ position: 'relative' }}>
          <Search size={18} aria-hidden style={{ position: 'absolute', left: 14, top: 15, color: 'var(--testo-2)' }} />
          <input id="cerca" style={{ paddingLeft: 40, width: '100%' }} placeholder="Cerca per nome, email, codice fiscale" value={cerca} onChange={(e) => setCerca(e.target.value)} />
        </div>
      </div>
      <div className="fila-pulsanti" style={{ marginBottom: 12 }}>
        <div className="campo" style={{ flex: 1, margin: 0 }}>
          <label htmlFor="ff" className="visually-hidden">Fascia</label>
          <select id="ff" value={filtroFascia} onChange={(e) => setFiltroFascia(e.target.value)}>
            <option value="">Tutte le fasce</option>
            {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </select>
        </div>
        <div className="campo" style={{ flex: 1, margin: 0 }}>
          <label htmlFor="ft" className="visually-hidden">Tipo</label>
          <select id="ft" value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
            <option value="">Tutti</option>
            <option value="animatore">Animatori</option>
            <option value="volontario">Volontari</option>
            <option value="coordinatore">Coordinatori</option>
          </select>
        </div>
      </div>
      <Messaggio tipo="errore">{!bozza && errore}</Messaggio>
      <div className="scheda" style={{ paddingTop: 0, paddingBottom: 0 }}>
        {filtrati.length === 0 && <p className="vuoto">Nessun utente.</p>}
        <ul className="lista">
          {filtrati.map((u) => (
            <li key={u.id}>
              <button className="riga" style={{ width: '100%', background: 'none', border: 0, padding: 0, textAlign: 'left', cursor: 'pointer', opacity: u.attivo ? 1 : 0.5 }}
                onClick={() => { setErrore(''); setFoto(null); setBozza({ ...u }) }}>
                <Avatar path={u.foto_path} nome={`${u.nome} ${u.cognome}`} />
                <span className="cresce">
                  <strong>{u.cognome} {u.nome}</strong>
                  <span className="sotto" style={{ display: 'block' }}>
                    {u.tipo === 'volontario' ? 'Volontario' : 'Animatore'}{u.ruolo === 'coordinatore' && ' · Coordinatore'}{!u.attivo && ' · disattivato'}
                  </span>
                </span>
                {u.fascia_id && <BadgeFascia fascia={fasce.find((f) => f.id === u.fascia_id)} />}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {bozza && (
        <Dialogo titolo={bozza.id ? 'Modifica utente' : 'Nuovo utente'} onChiudi={() => setBozza(null)}>
          <form onSubmit={salva}>
            <Messaggio tipo="errore">{errore}</Messaggio>
            <div className="campo"><label htmlFor="u-nome">Nome</label><input id="u-nome" required value={bozza.nome} onChange={(e) => set('nome', e.target.value)} /></div>
            <div className="campo"><label htmlFor="u-cognome">Cognome</label><input id="u-cognome" required value={bozza.cognome} onChange={(e) => set('cognome', e.target.value)} /></div>
            <div className="campo"><label htmlFor="u-email">Email</label><input id="u-email" type="email" required value={bozza.email} onChange={(e) => set('email', e.target.value)} /></div>
            <div className="campo"><label htmlFor="u-cf">Codice fiscale</label><input id="u-cf" maxLength={16} style={{ textTransform: 'uppercase' }} value={bozza.codice_fiscale ?? ''} onChange={(e) => set('codice_fiscale', e.target.value.toUpperCase())} /></div>
            <div className="campo"><label htmlFor="u-tel">Telefono</label><input id="u-tel" type="tel" value={bozza.telefono ?? ''} onChange={(e) => set('telefono', e.target.value)} /></div>
            <div className="campo">
              <label htmlFor="u-tipo">Tipo</label>
              <select id="u-tipo" value={bozza.tipo} onChange={(e) => set('tipo', e.target.value as Bozza['tipo'])}>
                <option value="animatore">Animatore</option><option value="volontario">Volontario</option>
              </select>
            </div>
            <div className="campo">
              <label htmlFor="u-fascia">Fascia</label>
              <select id="u-fascia" value={bozza.fascia_id ?? ''} onChange={(e) => set('fascia_id', e.target.value ? Number(e.target.value) : null)}>
                <option value="">Nessuna</option>
                {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome} ({f.sede})</option>)}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="u-ruolo">Ruolo</label>
              <select id="u-ruolo" value={bozza.ruolo} onChange={(e) => set('ruolo', e.target.value as Bozza['ruolo'])} disabled={bozza.id === io?.id}>
                <option value="utente">Utente</option><option value="coordinatore">Coordinatore</option>
              </select>
            </div>
            <div className="campo">
              <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>Foto</span>
              {bozza.foto_path && !foto && <div style={{ alignSelf: 'flex-start' }}><FotoIngrandibile path={bozza.foto_path} nome={`${bozza.nome} ${bozza.cognome}`} /></div>}
              {foto && <p className="sotto" style={{ margin: 0 }}>Scelta: {foto.name}</p>}
              <div style={{ alignSelf: 'flex-start' }}><SceltaFoto onFoto={setFoto} fotocamera="environment" /></div>
            </div>
            <label className="riga" style={{ marginBottom: 16, minHeight: 44 }}>
              <input type="checkbox" checked={bozza.attivo} disabled={bozza.id === io?.id} onChange={(e) => set('attivo', e.target.checked)} style={{ width: 22, height: 22 }} />
              Attivo (può entrare nell'app)
            </label>
            <div className="fila-pulsanti">
              <button className="pulsante" disabled={invio}>{invio ? 'Salvataggio…' : 'Salva'}</button>
              <button type="button" className="pulsante leggero" onClick={() => setBozza(null)}>Annulla</button>
            </div>
          </form>
        </Dialogo>
      )}
    </>
  )
}
