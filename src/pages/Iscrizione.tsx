import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ClipboardList, Heart, Shirt, UserRound } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { caricaIscrizione, chiaveDisp, salvaIscrizione, type DatiAnagrafica } from '../lib/iscrizione'
import { caricaFoto } from '../lib/foto'
import { supabase } from '../lib/supabase'
import { giornoBreve, scadenzaTesto } from '../lib/date'
import { messaggioErrore } from '../lib/errori'
import { TAGLIE, type Taglia } from '../lib/tipi'
import { Avatar, Caricamento, Logo, Messaggio } from '../components/Comuni'
import SceltaFoto from '../components/SceltaFoto'

const vuota: DatiAnagrafica = {
  data_nascita: '', residenza: '', emergenza_nome: '', emergenza_telefono: '',
  scuola: '', classe: '', sport: '', hobby: '', strumento: '', punti_forza: '', fragilita: '', note_coordinatori: '',
  taglia_maglia: null, taglia_pantaloncini: null,
}

/** Iscrizione: al primo accesso è obbligatoria, poi si modifica dal Profilo */
export default function Iscrizione({ primoAccesso = false }: { primoAccesso?: boolean }) {
  const { profilo, settimane, fasceOrarie, ricarica, esci } = useSessione()
  const navigate = useNavigate()
  const [dati, setDati] = useState({ nome: profilo?.nome ?? '', cognome: profilo?.cognome ?? '', telefono: profilo?.telefono ?? '' })
  const [ana, setAna] = useState<DatiAnagrafica | null>(null)
  const [caselle, setCaselle] = useState<Set<string>>(new Set())
  const [foto, setFoto] = useState(profilo?.foto_path ?? null)
  const [versione, setVersione] = useState('')
  const [caricoFoto, setCaricoFoto] = useState(false)
  const [invio, setInvio] = useState(false)
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'errore'; testo: string } | null>(null)
  const fo = fasceOrarie.filter((f) => f.attiva)
  const [adesso] = useState(() => Date.now())
  const aperta = (scadenza: string) => Date.parse(scadenza) >= adesso

  useEffect(() => {
    if (!profilo) return
    caricaIscrizione(profilo.id)
      .then(({ anagrafica, disponibilita }) => {
        if (anagrafica) {
          const { profilo_id: _p, completata_il: _c, updated_at: _u, ...resto } = anagrafica
          setAna({ ...vuota, ...Object.fromEntries(Object.entries(resto).map(([k, v]) => [k, v ?? (k.startsWith('taglia') ? null : '')])) } as DatiAnagrafica)
        } else setAna(vuota)
        setCaselle(new Set(disponibilita.map((d) => chiaveDisp(d.settimana, d.fascia_oraria_id))))
      })
      .catch((e) => { setAna(vuota); setMsg({ tipo: 'errore', testo: messaggioErrore(e) }) })
  }, [profilo])

  if (!profilo || !ana) return <Caricamento />

  const set = <K extends keyof DatiAnagrafica>(k: K, v: DatiAnagrafica[K]) => setAna({ ...ana, [k]: v })
  const testo = (k: keyof DatiAnagrafica) => (ana[k] as string | null) ?? ''

  function cambia(k: string) {
    const n = new Set(caselle)
    if (n.has(k)) n.delete(k)
    else n.add(k)
    setCaselle(n)
  }

  async function nuovaFoto(file: File) {
    if (!profilo) return
    setCaricoFoto(true)
    setMsg(null)
    try {
      const path = await caricaFoto(profilo.id, file)
      const { error } = await supabase.rpc('aggiorna_mia_foto', { path })
      if (error) throw error
      setFoto(path)
      setVersione(String(Date.now()))
    } catch (e) {
      setMsg({ tipo: 'errore', testo: messaggioErrore(e) })
    } finally {
      setCaricoFoto(false)
    }
  }

  async function invia(e: FormEvent) {
    e.preventDefault()
    if (!profilo || !ana) return
    if (!foto) { setMsg({ tipo: 'errore', testo: 'Aggiungi una tua foto: è obbligatoria.' }); return }
    if (!ana.taglia_maglia || !ana.taglia_pantaloncini) { setMsg({ tipo: 'errore', testo: 'Scegli la taglia della maglia e dei pantaloncini.' }); return }
    setInvio(true)
    setMsg(null)
    try {
      await salvaIscrizione(profilo.id, dati, ana, caselle, settimane.filter((s) => aperta(s.scadenza_presenze)))
      await ricarica()
      if (primoAccesso) navigate('/', { replace: true })
      else setMsg({ tipo: 'ok', testo: 'Iscrizione aggiornata.' })
    } catch (err) {
      setMsg({ tipo: 'errore', testo: messaggioErrore(err) })
    } finally {
      setInvio(false)
    }
  }

  return (
    <>
      {primoAccesso && <div className="logo-accesso" style={{ marginBottom: 8 }}><Logo completo altezza={80} /></div>}
      <h1>{primoAccesso ? 'Benvenuto! Completa l\'iscrizione' : 'La mia iscrizione'}</h1>
      {primoAccesso && <p>Serve una volta sola. I tuoi dati li vedono solo i coordinatori. I campi con * sono obbligatori.</p>}

      <form onSubmit={invia}>
        <section className="scheda">
          <h2><UserRound size={22} aria-hidden /> I tuoi dati</h2>
          <div className="campo"><label htmlFor="i-nome">Nome *</label>
            <input id="i-nome" required autoComplete="given-name" value={dati.nome} onChange={(e) => setDati({ ...dati, nome: e.target.value })} /></div>
          <div className="campo"><label htmlFor="i-cognome">Cognome *</label>
            <input id="i-cognome" required autoComplete="family-name" value={dati.cognome} onChange={(e) => setDati({ ...dati, cognome: e.target.value })} /></div>
          <div className="campo"><label htmlFor="i-nascita">Data di nascita *</label>
            <input id="i-nascita" type="date" required min="1940-01-01" max="2020-12-31" autoComplete="bday" value={testo('data_nascita')} onChange={(e) => set('data_nascita', e.target.value)} /></div>
          <div className="campo"><label htmlFor="i-residenza">Luogo di residenza *</label>
            <input id="i-residenza" required placeholder="Es. Luino" autoComplete="address-level2" value={testo('residenza')} onChange={(e) => set('residenza', e.target.value)} /></div>
          <div className="campo"><label htmlFor="i-tel">Il tuo numero di telefono *</label>
            <input id="i-tel" type="tel" required minLength={6} autoComplete="tel" value={dati.telefono} onChange={(e) => setDati({ ...dati, telefono: e.target.value })} /></div>
        </section>

        <section className="scheda">
          <h2><Heart size={22} aria-hidden /> Contatto di emergenza *</h2>
          <p className="sotto">Chi chiamiamo se succede qualcosa (un genitore, se sei minorenne).</p>
          <div className="campo"><label htmlFor="i-em-nome">Nome e parentela *</label>
            <input id="i-em-nome" required placeholder="Es. Maria Rossi (mamma)" value={testo('emergenza_nome')} onChange={(e) => set('emergenza_nome', e.target.value)} /></div>
          <div className="campo"><label htmlFor="i-em-tel">Telefono *</label>
            <input id="i-em-tel" type="tel" required minLength={6} value={testo('emergenza_telefono')} onChange={(e) => set('emergenza_telefono', e.target.value)} /></div>
        </section>

        <section className="scheda" style={{ textAlign: 'center' }}>
          <h2 style={{ justifyContent: 'center' }}>La tua foto *</h2>
          <p className="sotto">Una foto del viso, per riconoscerti. La vedono solo i coordinatori.</p>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0 12px' }}>
            <Avatar path={foto} nome={`${dati.nome} ${dati.cognome}`} grande versione={versione} />
          </div>
          {caricoFoto ? <p className="sotto">Caricamento della foto…</p> : <SceltaFoto onFoto={nuovaFoto} testoScatta={foto ? 'Nuova foto' : 'Scatta foto'} />}
        </section>

        <section className="scheda">
          <h2><ClipboardList size={22} aria-hidden /> La tua disponibilità</h2>
          <p className="sotto">Quando pensi di esserci? Serve ai coordinatori per fare le squadre. Ogni settimana confermerai le presenze vere entro il mercoledì prima.</p>
          <div className="griglia-presenze" style={{ gridTemplateColumns: `minmax(92px, auto) repeat(${fo.length}, 1fr)` }}>
            <span />
            {fo.map((f) => <span key={f.id} className="intestazione">{f.nome}</span>)}
            {settimane.map((s) => {
              const si = aperta(s.scadenza_presenze)
              return (
                <div key={s.numero} style={{ display: 'contents' }}>
                  <span className="giorno">Sett. {s.numero}<span className="sotto" style={{ display: 'block', fontSize: '0.75rem' }}>{giornoBreve(s.inizio)}</span></span>
                  {fo.map((f) => {
                    const k = chiaveDisp(s.numero, f.id)
                    const on = caselle.has(k)
                    return (
                      <button type="button" key={k} className="cella" aria-pressed={on} disabled={!si}
                        aria-label={`Settimana ${s.numero} ${f.nome}: ${on ? 'disponibile' : 'non disponibile'}`} onClick={() => cambia(k)}>
                        {on && <Check size={22} aria-hidden />}
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </div>
          {settimane.some((s) => !aperta(s.scadenza_presenze)) && <p className="sotto" style={{ marginTop: 8 }}>Le settimane già chiuse non si possono cambiare.</p>}
          {settimane[0] && aperta(settimane[0].scadenza_presenze) && <p className="sotto" style={{ marginTop: 8 }}>Puoi cambiarla fino a {scadenzaTesto(settimane[0].scadenza_presenze)} per la prima settimana.</p>}
        </section>

        <section className="scheda">
          <h2>Per conoscerti meglio</h2>
          <p className="sotto">Facoltativo, ma ci aiuta a fare squadre equilibrate.</p>
          <div className="campo"><label htmlFor="i-scuola">Scuola frequentata (indirizzo di studi)</label>
            <input id="i-scuola" placeholder="Es. Liceo scientifico" value={testo('scuola')} onChange={(e) => set('scuola', e.target.value)} /></div>
          <div className="campo"><label htmlFor="i-classe">Classe</label>
            <input id="i-classe" placeholder="Es. 3ª" value={testo('classe')} onChange={(e) => set('classe', e.target.value)} /></div>
          <div className="campo"><label htmlFor="i-sport">Sport</label>
            <input id="i-sport" value={testo('sport')} onChange={(e) => set('sport', e.target.value)} /></div>
          <div className="campo"><label htmlFor="i-hobby">Hobby</label>
            <input id="i-hobby" value={testo('hobby')} onChange={(e) => set('hobby', e.target.value)} /></div>
          <div className="campo"><label htmlFor="i-strumento">Suoni uno strumento? Quale?</label>
            <input id="i-strumento" placeholder="Es. chitarra" value={testo('strumento')} onChange={(e) => set('strumento', e.target.value)} /></div>
          <div className="campo"><label htmlFor="i-forza">I tuoi punti di forza</label>
            <textarea id="i-forza" rows={2} value={testo('punti_forza')} onChange={(e) => set('punti_forza', e.target.value)} /></div>
          <div className="campo"><label htmlFor="i-fragili">I tuoi punti di fragilità</label>
            <textarea id="i-fragili" rows={2} value={testo('fragilita')} onChange={(e) => set('fragilita', e.target.value)} /></div>
          <div className="campo"><label htmlFor="i-note">Qualcosa da dire al don e ai coordinatori</label>
            <textarea id="i-note" rows={3} value={testo('note_coordinatori')} onChange={(e) => set('note_coordinatori', e.target.value)} /></div>
        </section>

        <section className="scheda">
          <h2><Shirt size={22} aria-hidden /> Taglie *</h2>
          <div className="fila-pulsanti">
            <div className="campo" style={{ flex: 1, minWidth: 130 }}><label htmlFor="i-maglia">Maglia *</label>
              <select id="i-maglia" required value={ana.taglia_maglia ?? ''} onChange={(e) => set('taglia_maglia', (e.target.value || null) as Taglia | null)}>
                <option value="">Scegli</option>{TAGLIE.map((t) => <option key={t}>{t}</option>)}
              </select></div>
            <div className="campo" style={{ flex: 1, minWidth: 130 }}><label htmlFor="i-pant">Pantaloncini *</label>
              <select id="i-pant" required value={ana.taglia_pantaloncini ?? ''} onChange={(e) => set('taglia_pantaloncini', (e.target.value || null) as Taglia | null)}>
                <option value="">Scegli</option>{TAGLIE.map((t) => <option key={t}>{t}</option>)}
              </select></div>
          </div>
        </section>

        {msg && <Messaggio tipo={msg.tipo}>{msg.testo}</Messaggio>}
        <button className="pulsante pieno" disabled={invio || caricoFoto}>{invio ? 'Salvataggio…' : primoAccesso ? 'Completa l\'iscrizione' : 'Salva'}</button>
      </form>
      {primoAccesso && <button className="pulsante leggero pieno" style={{ marginTop: 8 }} onClick={esci}>Esci</button>}
    </>
  )
}
