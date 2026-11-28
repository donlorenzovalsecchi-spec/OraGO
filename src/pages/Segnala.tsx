import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Phone, Send } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { supabase } from '../lib/supabase'
import { messaggioErrore } from '../lib/errori'
import { dataEstesa, oggiISO } from '../lib/date'
import { GRAVITA, SEDI, type Categoria, type Gravita, type Sede, type Segnalazione } from '../lib/tipi'
import { Messaggio } from '../components/Comuni'

export default function Segnala() {
  const { profilo, fasce } = useSessione()
  const miaFascia = fasce.find((f) => f.id === profilo?.fascia_id)
  const [categorie, setCategorie] = useState<Categoria[]>([])
  const [mie, setMie] = useState<Segnalazione[]>([])
  const [categoria, setCategoria] = useState<number | ''>('')
  const [gravita, setGravita] = useState<Gravita>('informazione')
  const [giorno, setGiorno] = useState(oggiISO())
  const [fascia, setFascia] = useState<number | ''>(miaFascia?.id ?? '')
  const [sede, setSede] = useState<Sede | ''>(miaFascia?.sede ?? '')
  const [squadra, setSquadra] = useState('')
  const [testo, setTesto] = useState('')
  const [invio, setInvio] = useState(false)
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)

  const carica = useCallback(async () => {
    const [c, s] = await Promise.all([
      supabase.from('categorie_segnalazione').select('*').eq('attiva', true).order('ordine'),
      supabase.from('segnalazioni').select('*').eq('autore_id', profilo?.id ?? '').order('created_at', { ascending: false }).limit(20),
    ])
    setCategorie((c.data as Categoria[]) ?? [])
    setMie((s.data as Segnalazione[]) ?? [])
  }, [profilo?.id])
  useEffect(() => { carica() }, [carica])

  async function invia(e: FormEvent) {
    e.preventDefault()
    if (!categoria || !profilo) return
    setInvio(true)
    setMsg(null)
    const { data: nuova, error } = await supabase.from('segnalazioni').insert({
      autore_id: profilo.id, categoria_id: categoria, gravita, giorno,
      fascia_id: fascia || null, sede: sede || null, squadra: squadra.trim() || null, testo: testo.trim(),
    }).select('id').single()
    setInvio(false)
    if (error) return setMsg({ tipo: 'errore', testo: messaggioErrore(error) })
    // Avviso push ai coordinatori: se non parte, la segnalazione resta comunque salvata
    supabase.functions.invoke('notifiche', { body: { azione: 'segnalazione', segnalazione_id: nuova.id } }).catch(() => {})
    setMsg({ tipo: 'ok', testo: 'Segnalazione inviata al coordinatore. Grazie!' })
    setTesto('')
    setSquadra('')
    setCategoria('')
    setGravita('informazione')
    carica()
  }

  const nomeCat = (id: number) => categorie.find((c) => c.id === id)?.nome ?? ''

  return (
    <>
      <h1>Segnala</h1>
      <p className="sotto">Racconta un fatto importante della giornata. La legge solo il coordinatore.</p>
      <div className="avviso errore riga" role="note">
        <Phone size={20} aria-hidden />
        <span>Per un'urgenza chiama subito o avvisa a voce un responsabile: la segnalazione non basta. <Link to="/info/rubrica">Rubrica</Link></span>
      </div>
      <form className="scheda" onSubmit={invia}>
        <div className="campo">
          <label htmlFor="s-cat">Categoria</label>
          <select id="s-cat" required value={categoria} onChange={(e) => setCategoria(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Scegli…</option>
            {categorie.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
        <fieldset className="campo" style={{ border: 0, padding: 0 }}>
          <legend style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 6 }}>Gravità</legend>
          <div className="schede-giorni">
            {(Object.keys(GRAVITA) as Gravita[]).map((g) => (
              <button type="button" key={g} aria-pressed={gravita === g} className={`grav-${g}`} onClick={() => setGravita(g)}>{GRAVITA[g]}</button>
            ))}
          </div>
        </fieldset>
        <div className="campo"><label htmlFor="s-giorno">Giorno</label><input id="s-giorno" type="date" value={giorno} onChange={(e) => setGiorno(e.target.value)} /></div>
        <div className="fila-pulsanti">
          <div className="campo" style={{ flex: 1, minWidth: 150 }}>
            <label htmlFor="s-fascia">Fascia</label>
            <select id="s-fascia" value={fascia} onChange={(e) => { const f = fasce.find((x) => x.id === Number(e.target.value)); setFascia(f?.id ?? ''); if (f) setSede(f.sede) }}>
              <option value="">—</option>
              {fasce.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
            </select>
          </div>
          <div className="campo" style={{ flex: 1, minWidth: 120 }}>
            <label htmlFor="s-sede">Sede</label>
            <select id="s-sede" value={sede} onChange={(e) => setSede(e.target.value as Sede | '')}>
              <option value="">—</option><option value="Luino">Luino</option><option value="Creva">Creva</option>
            </select>
          </div>
        </div>
        <div className="campo"><label htmlFor="s-squadra">Squadra o gruppo coinvolto</label><input id="s-squadra" value={squadra} onChange={(e) => setSquadra(e.target.value)} placeholder="es. Squadra gialla" /></div>
        <div className="campo">
          <label htmlFor="s-testo">Cosa è successo</label>
          <textarea id="s-testo" required minLength={3} maxLength={4000} value={testo} onChange={(e) => setTesto(e.target.value)} />
          <span className="sotto">Niente cognomi dei bambini: scrivi solo il nome e l'iniziale, oppure la squadra.</span>
        </div>
        {msg && <Messaggio tipo={msg.tipo}>{msg.testo}</Messaggio>}
        <button className="pulsante pieno" disabled={invio || !categoria || testo.trim().length < 3}><Send size={20} aria-hidden /> {invio ? 'Invio…' : 'Invia segnalazione'}</button>
      </form>

      {mie.length > 0 && (
        <section className="scheda">
          <h2>Le mie segnalazioni</h2>
          <ul className="lista">
            {mie.map((s) => (
              <li key={s.id}>
                <div className="riga">
                  <strong className="cresce">{nomeCat(s.categoria_id)}</strong>
                  <span className={`badge ${s.stato === 'gestita' ? 'ok' : 'neutro'}`}>{s.stato === 'gestita' ? 'Gestita' : 'Inviata'}</span>
                </div>
                <div className="sotto" style={{ textTransform: 'capitalize' }}>{dataEstesa(s.giorno)}{s.sede && ` · ${SEDI[s.sede]}`}</div>
                <p style={{ margin: '4px 0 0', whiteSpace: 'pre-line' }}>{s.testo}</p>
                {s.nota_coordinatore && <p className="sotto" style={{ marginTop: 4 }}>Nota del coordinatore: {s.nota_coordinatore}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
