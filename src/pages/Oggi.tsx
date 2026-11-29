import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, CalendarDays, Palette, Sun, Users } from 'lucide-react'
import { useSessione } from '../context/Sessione'
import { caricaProgrammi } from '../lib/programmi'
import { dataEstesa, giornoDellaSettimana, numeroGiorno, oggiISO, scadenzaTesto, settimanaDaConfermare, settimanaDi } from '../lib/date'
import { caricaLaboratori, caricaServizi, mieiTurni, orarioLab, type LaboratorioCompleto } from '../lib/organizzazione'
import { supabase } from '../lib/supabase'
import { SEDI, type Programma, type Servizio, type Turno } from '../lib/tipi'
import { BadgeFascia } from '../components/Comuni'
import ElencoAttivita from '../components/ElencoAttivita'
import { invitoNascosto, nascondiInvito, passwordImpostata } from '../lib/accesso'
import { Bell, ClipboardCheck, KeyRound } from 'lucide-react'
import { mieiQuestionari, type QuestionarioStato } from '../lib/verifiche'
import { caricaAvvisi, lettiFino } from '../lib/avvisi'
import { iscrizioneAttuale, pushSupportate } from '../lib/push'
import type { Notifica } from '../lib/tipi'
import AttivaNotifiche from '../components/AttivaNotifiche'
import { installata } from '../lib/push'
import { caricaGiochi, caricaListeGiochi, caricaSlot } from '../lib/giochi'
import { ora } from '../lib/date'
import type { Campo, ContenutoHome, Gioco, SlotGioco } from '../lib/tipi'
import { Dices, HandHeart, Phone, Pin, X } from 'lucide-react'
import { caricaEmergenza, numeroTel, type Emergenza } from '../lib/impostazioni'

const K_INVITO_PUSH = 'orago.invito-notifiche-nascosto'
const K_PRIMA_VOLTA = 'orago.prima-volta-nascosta'
const primaVoltaNascosta = () => { try { return localStorage.getItem(K_PRIMA_VOLTA) === '1' } catch { return false } }
const invitoPushNascosto = () => { try { return localStorage.getItem(K_INVITO_PUSH) === '1' } catch { return false } }

export default function Oggi() {
  const { profilo, settimane, fasce, fasceOrarie } = useSessione()
  const oggi = oggiISO()
  const giorno = numeroGiorno(settimane, oggi)
  const settimana = settimanaDi(settimane, oggi)
  const [programma, setProgramma] = useState<Programma[] | null>(null)
  const [mostraInvito, setMostraInvito] = useState(!passwordImpostata() && !invitoNascosto())
  const primo = settimane[0]?.inizio
  const mancano = primo && oggi < primo ? Math.round((Date.parse(primo) - Date.parse(oggi)) / 86400000) : null

  const [turni, setTurni] = useState<Turno[]>([])
  const [servizi, setServizi] = useState<Servizio[]>([])
  const [labs, setLabs] = useState<LaboratorioCompleto[]>([])
  const daConfermare = settimanaDaConfermare(settimane)
  const [confermata, setConfermata] = useState(true)
  const [verificheAperte, setVerificheAperte] = useState<QuestionarioStato[]>([])
  const [ultimoAvviso, setUltimoAvviso] = useState<Notifica | null>(null)
  const [invitoPush, setInvitoPush] = useState(false)
  const [primaVolta, setPrimaVolta] = useState(() => !installata() && !primaVoltaNascosta())
  const [fissati, setFissati] = useState<ContenutoHome[]>([])
  const [mieiGiochi, setMieiGiochi] = useState<{ g: Gioco; s: SlotGioco }[]>([])
  const [campi, setCampi] = useState<Campo[]>([])
  const [emergenza, setEmergenza] = useState<Emergenza | null>(null)
  const [pensiero, setPensiero] = useState<{ titolo: string | null; testo: string } | null>(null)

  useEffect(() => {
    if (!profilo) return
    caricaEmergenza().then(setEmergenza).catch(() => {})
    supabase.from('pensieri_giorno').select('titolo, testo').eq('giorno', oggi).maybeSingle()
      .then(({ data }) => setPensiero(data as { titolo: string | null; testo: string } | null))
  }, [profilo, oggi])

  useEffect(() => {
    if (!profilo) return
    // Il database manda solo i contenuti destinati a me; il coordinatore li riceve tutti, quindi si filtra anche qui
    Promise.all([
      supabase.from('contenuti_home').select('*').or(`dal.is.null,dal.lte.${oggi}`).or(`al.is.null,al.gte.${oggi}`)
        .order('ordine').order('created_at', { ascending: false }),
      supabase.from('squadre_animatori').select('squadra_id').eq('profilo_id', profilo.id).maybeSingle(),
    ]).then(([c, sq]) => {
      const mia = (sq.data as { squadra_id: number } | null)?.squadra_id ?? null
      setFissati(((c.data as ContenutoHome[]) ?? []).filter((x) =>
        (!(x.ruoli ?? []).length || (x.ruoli.includes('coordinatori') && profilo.ruolo === 'coordinatore')
          || (x.ruoli.includes('volontari') && profilo.tipo === 'volontario') || (x.ruoli.includes('animatori') && profilo.tipo === 'animatore'))
        && (!x.fascia_id || x.fascia_id === profilo.fascia_id) && (!x.squadra_id || x.squadra_id === mia)))
    })
    caricaSlot({ giorno: oggi })
      .then(async (sl) => {
        const g = await caricaGiochi(sl.map((x) => x.id))
        setMieiGiochi(g.filter((x) => x.stato === 'approvato' && x.spiegatore_id === profilo.id)
          .map((x) => ({ g: x, s: sl.find((y) => y.id === x.slot_id)! }))
          .sort((a, b) => (a.g.ora_inizio ?? a.s.ora_inizio).localeCompare(b.g.ora_inizio ?? b.s.ora_inizio)))
      }).catch(() => {})
    caricaListeGiochi().then(({ campi }) => setCampi(campi)).catch(() => {})
  }, [profilo, oggi])

  useEffect(() => {
    if (!profilo) return
    mieiQuestionari(profilo.id).then((l) => setVerificheAperte(l.filter((x) => x.aperto && !x.risposta))).catch(() => {})
    caricaAvvisi(1).then((l) => setUltimoAvviso(l[0] ?? null)).catch(() => {})
    if (pushSupportate() && !invitoPushNascosto())
      iscrizioneAttuale().then((s) => setInvitoPush(!s || Notification.permission !== 'granted')).catch(() => {})
  }, [profilo])

  useEffect(() => {
    if (!profilo) return
    mieiTurni(profilo.id, oggi).then(setTurni)
    caricaServizi(true).then(setServizi).catch(() => {})
    caricaLaboratori(profilo.id)
      .then(({ laboratori }) => setLabs(laboratori.filter((l) => l.mio && l.giorni.includes(giornoDellaSettimana(oggi)))))
      .catch(() => {})
  }, [profilo, oggi])

  useEffect(() => {
    if (!profilo || !daConfermare) return
    supabase.from('presenze_conferme').select('settimana').eq('profilo_id', profilo.id).eq('settimana', daConfermare.numero)
      .maybeSingle().then(({ data }) => setConfermata(!!data))
  }, [profilo, daConfermare])

  // Promemoria dal lunedì al mercoledì della settimana della scadenza
  const oreAllaScadenza = daConfermare ? (Date.parse(daConfermare.scadenza_presenze) - Date.now()) / 3600000 : Infinity
  const mostraPromemoria = !!daConfermare && !confermata && oreAllaScadenza <= 72 && giornoDellaSettimana(oggi) <= 3

  useEffect(() => {
    if (!settimana) return
    caricaProgrammi(settimana.numero, profilo?.fascia_id ?? null)
      .then((r) => setProgramma(r.filter((x) => x.giorno === oggi)))
      .catch(() => setProgramma([]))
  }, [settimana, profilo?.fascia_id, oggi])

  return (
    <>
      {emergenza && (
        <a className="pulsante chiama-urgenza" href={`tel:${numeroTel(emergenza.telefono)}`}>
          <Phone size={20} aria-hidden /> Urgenza? Chiama {emergenza.nome}
        </a>
      )}
      <p className="sotto" style={{ textTransform: 'capitalize', marginBottom: 2 }}>{dataEstesa(oggi)}</p>
      <h1>Ciao {profilo?.nome}!</h1>
      <p>
        <BadgeFascia fascia={fasce.find((f) => f.id === profilo?.fascia_id)} />
      </p>

      {pensiero && (
        <section className="scheda pensiero">
          <h2><HandHeart size={20} aria-hidden /> {pensiero.titolo || 'Pensiero del giorno'}</h2>
          <p style={{ whiteSpace: 'pre-wrap', marginBottom: 0 }}>{pensiero.testo}</p>
        </section>
      )}

      {fissati.map((c) => (
        <div className="scheda fissato" key={c.id}>
          <h2><Pin size={20} aria-hidden /> {c.titolo}</h2>
          {c.testo && <p style={{ whiteSpace: 'pre-wrap', marginBottom: c.link ? 8 : 0 }}>{c.testo}</p>}
          {c.link && (c.link.startsWith('/')
            ? <Link to={c.link} className="pulsante secondario piccolo">Apri</Link>
            : <a href={c.link} target="_blank" rel="noreferrer" className="pulsante secondario piccolo">Apri il link</a>)}
        </div>
      ))}

      {mostraPromemoria && daConfermare && (
        <div className="scheda promemoria">
          <h2><CalendarCheck size={22} aria-hidden /> Conferma le presenze</h2>
          <p>Settimana {daConfermare.numero}: entro {scadenzaTesto(daConfermare.scadenza_presenze)}.</p>
          <Link to="/presenze" className="pulsante piccolo">Conferma ora</Link>
        </div>
      )}

      {verificheAperte.map(({ q }) => (
        <div className="scheda promemoria" key={q.id}>
          <h2><ClipboardCheck size={22} aria-hidden /> {q.titolo}</h2>
          <p>È aperta fino a {scadenzaTesto(q.chiusura)}. Bastano due minuti.</p>
          <Link to="/verifica" className="pulsante piccolo">Compila la verifica</Link>
        </div>
      ))}

      {ultimoAvviso && ultimoAvviso.created_at > lettiFino() && (
        <Link to="/avvisi" className="scheda" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
          <h2><Bell size={22} aria-hidden /> {ultimoAvviso.titolo}</h2>
          <p style={{ marginBottom: 0 }}>{ultimoAvviso.testo}</p>
        </Link>
      )}

      {giorno ? (
        <div className="scheda">
          <h2><Sun size={22} aria-hidden /> Giorno {giorno.n} di {giorno.totale}</h2>
          <p className="sotto">Settimana {settimana?.numero}</p>
        </div>
      ) : mancano !== null ? (
        <div className="scheda">
          <h2><Sun size={22} aria-hidden /> Mancano {mancano} giorni</h2>
          <p className="sotto">L'Oratorio Estivo inizia mercoledì 9 giugno 2027.</p>
        </div>
      ) : (
        <div className="scheda"><h2>Oratorio Estivo 2027</h2><p className="sotto">Grazie per il servizio di quest'estate!</p></div>
      )}

      {(mieiGiochi.length > 0 || labs.length > 0 || turni.length > 0) && (
        <section className="scheda">
          <h2><Users size={22} aria-hidden /> I miei impegni di oggi</h2>
          <ul className="lista">
            {mieiGiochi.map(({ g, s: sl }) => (
              <li key={g.id}>
                <span className="sotto"><Dices size={14} aria-hidden style={{ verticalAlign: '-2px' }} /> Gioco da spiegare · {ora(g.ora_inizio ?? sl.ora_inizio)}–{ora(g.ora_fine ?? sl.ora_fine)}</span>
                <strong style={{ display: 'block' }}>{g.nome}</strong>
                {g.campo_id && <span className="sotto" style={{ display: 'block' }}>{campi.find((c) => c.id === g.campo_id)?.nome}</span>}
              </li>
            ))}
            {labs.map((l) => (
              <li key={l.id}>
                <span className="sotto"><Palette size={14} aria-hidden style={{ verticalAlign: '-2px' }} /> Laboratorio{orarioLab(l) ? ` · ${orarioLab(l)}` : ''}</span>
                <strong style={{ display: 'block' }}>{l.nome}</strong>
                {l.luogo && <span className="sotto" style={{ display: 'block' }}>{l.luogo}</span>}
              </li>
            ))}
            {turni.map((t) => (
              <li key={t.id}>
                <span className="sotto"><Users size={14} aria-hidden style={{ verticalAlign: '-2px' }} /> Servizio · {fasceOrarie.find((f) => f.id === t.fascia_oraria_id)?.nome}</span>
                <strong style={{ display: 'block' }}>{servizi.find((x) => x.id === t.servizio_id)?.nome}</strong>
                <span className="sotto" style={{ display: 'block' }}>{SEDI[t.sede]}</span>
              </li>
            ))}
          </ul>
          <div className="fila-pulsanti">
            {mieiGiochi.length > 0 && <Link to="/info/giochi">Giochi</Link>}
            {labs.length > 0 && <Link to="/info/laboratori">Laboratori</Link>}
            {turni.length > 0 && <Link to="/info/turni">Turni</Link>}
          </div>
        </section>
      )}

      {settimana && (
        <section className="scheda">
          <h2><CalendarDays size={22} aria-hidden /> Il programma di oggi</h2>
          {programma && <ElencoAttivita righe={programma} fasce={fasce} />}
          <Link to="/info/programmi">Tutta la settimana</Link>
        </section>
      )}

      {mostraInvito && (
        <div className="scheda">
          <h2><KeyRound size={22} aria-hidden /> Entra più in fretta</h2>
          <p>Scegli una password nel profilo: il telefono la ricorda e la compila con Face ID o impronta.</p>
          <div className="fila-pulsanti">
            <Link to="/profilo" className="pulsante secondario piccolo">Scegli la password</Link>
            <button className="pulsante leggero piccolo" onClick={() => { nascondiInvito(); setMostraInvito(false) }}>Non ora</button>
          </div>
        </div>
      )}

      {invitoPush && (
        <div className="scheda">
          <AttivaNotifiche compatta onAttivate={() => setTimeout(() => setInvitoPush(false), 4000)} />
          <button className="pulsante leggero piccolo" style={{ marginTop: 8 }}
            onClick={() => { try { localStorage.setItem(K_INVITO_PUSH, '1') } catch { /* */ } setInvitoPush(false) }}>Non ora</button>
        </div>
      )}

      {primaVolta && (
        <div className="scheda" style={{ position: 'relative' }}>
          <button className="icona-btn" aria-label="Nascondi questo messaggio" style={{ position: 'absolute', top: 6, right: 6 }}
            onClick={() => { try { localStorage.setItem(K_PRIMA_VOLTA, '1') } catch { /* */ } setPrimaVolta(false) }}><X size={20} /></button>
          <h2>Prima volta?</h2>
          <p>Aggiungi l'app alla schermata Home: così si apre come un'app vera e potrai ricevere le notifiche.</p>
          <Link to="/come-installare" className="pulsante secondario piccolo">Come installarla</Link>
        </div>
      )}
      {emergenza && <div className="spazio-urgenza" aria-hidden />}
    </>
  )
}
