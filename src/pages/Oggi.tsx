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

const K_INVITO_PUSH = 'orago.invito-notifiche-nascosto'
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
      <p className="sotto" style={{ textTransform: 'capitalize', marginBottom: 2 }}>{dataEstesa(oggi)}</p>
      <h1>Ciao {profilo?.nome}!</h1>
      <p>
        <BadgeFascia fascia={fasce.find((f) => f.id === profilo?.fascia_id)} />
      </p>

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

      {turni.length > 0 && (
        <section className="scheda">
          <h2><Users size={22} aria-hidden /> I miei turni di oggi</h2>
          <ul className="lista">
            {turni.map((t) => (
              <li key={t.id}>
                <strong>{servizi.find((s) => s.id === t.servizio_id)?.nome}</strong>
                <span className="sotto" style={{ display: 'block' }}>{fasceOrarie.find((f) => f.id === t.fascia_oraria_id)?.nome} · {SEDI[t.sede]}</span>
              </li>
            ))}
          </ul>
          <Link to="/info/turni">Tutti i turni</Link>
        </section>
      )}

      {labs.length > 0 && (
        <section className="scheda">
          <h2><Palette size={22} aria-hidden /> I miei laboratori di oggi</h2>
          <ul className="lista">
            {labs.map((l) => (
              <li key={l.id}><strong>{l.nome}</strong><span className="sotto" style={{ display: 'block' }}>{[orarioLab(l), l.luogo].filter(Boolean).join(' · ')}</span></li>
            ))}
          </ul>
          <Link to="/info/laboratori">Tutti i laboratori</Link>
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

      <div className="scheda">
        <h2>Prima volta?</h2>
        <p>Aggiungi l'app alla schermata Home: così si apre come un'app vera e potrai ricevere le notifiche.</p>
        <Link to="/come-installare" className="pulsante secondario piccolo">Come installarla</Link>
      </div>
    </>
  )
}
