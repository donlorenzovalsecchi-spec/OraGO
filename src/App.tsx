import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { SessioneProvider, useSessione } from './context/Sessione'
import Layout from './components/Layout'
import { Caricamento, Logo } from './components/Comuni'
import { SoloCoordinatore } from './components/Protetto'
import Accesso from './pages/Accesso'
import Oggi from './pages/Oggi'
import Info from './pages/Info'
import Programmi from './pages/Programmi'
import Rubrica from './pages/Rubrica'
import Profilo from './pages/Profilo'
import ComeInstallare from './pages/ComeInstallare'
import Segnala from './pages/Segnala'
import Verifica from './pages/Verifica'
import Avvisi from './pages/Avvisi'
import Presenze from './pages/Presenze'
import Laboratori from './pages/Laboratori'
import Turni from './pages/Turni'
import Iscrizione from './pages/Iscrizione'
import Giochi from './pages/Giochi'
import PropostaGioco from './pages/PropostaGioco'
import Classifica from './pages/Classifica'
import InserisciRisultato from './pages/InserisciRisultato'
import Cronometro from './pages/strumenti/Cronometro'
import Timer from './pages/strumenti/Timer'
import Dadi from './pages/strumenti/Dadi'
import Segnapunti from './pages/strumenti/Segnapunti'
import Sorteggio from './pages/strumenti/Sorteggio'
import Psicologo from './pages/strumenti/Psicologo'
import Animazione from './pages/strumenti/Animazione'
import Lupus from './pages/strumenti/Lupus'
import Infiltrato from './pages/strumenti/Infiltrato'
import Mimo from './pages/strumenti/Mimo'
import ParoleVietate from './pages/strumenti/ParoleVietate'
import VentiDomande from './pages/strumenti/VentiDomande'
import CapoOrchestra from './pages/strumenti/CapoOrchestra'
const ArchivioGiochi = lazy(() => import('./pages/ArchivioGiochi'))
const Quiz = lazy(() => import('./pages/Quiz'))
const Indovinelli = lazy(() => import('./pages/strumenti/Indovinelli'))
const Disegna = lazy(() => import('./pages/strumenti/Disegna'))
const VeroFalso = lazy(() => import('./pages/strumenti/VeroFalso'))
const Suoni = lazy(() => import('./pages/strumenti/Suoni'))
const NomiCose = lazy(() => import('./pages/strumenti/NomiCose'))
const Occhiolino = lazy(() => import('./pages/strumenti/Occhiolino'))
const Catena = lazy(() => import('./pages/strumenti/Catena'))
const Storia = lazy(() => import('./pages/strumenti/Storia'))
const Canzoni = lazy(() => import('./pages/strumenti/Canzoni'))
const Tappabuchi = lazy(() => import('./pages/Tappabuchi'))
const Coordinatore = lazy(() => import('./pages/coord/Coordinatore'))
const Utenti = lazy(() => import('./pages/coord/Utenti'))
const ImportUtenti = lazy(() => import('./pages/coord/ImportUtenti'))
const GestioneRubrica = lazy(() => import('./pages/coord/GestioneRubrica'))
const GestioneProgrammi = lazy(() => import('./pages/coord/GestioneProgrammi'))
const GestionePresenze = lazy(() => import('./pages/coord/GestionePresenze'))
const GestioneLaboratori = lazy(() => import('./pages/coord/GestioneLaboratori'))
const GestioneTurni = lazy(() => import('./pages/coord/GestioneTurni'))
const Liste = lazy(() => import('./pages/coord/Liste'))
const GestioneSegnalazioni = lazy(() => import('./pages/coord/GestioneSegnalazioni'))
const GestioneVerifiche = lazy(() => import('./pages/coord/GestioneVerifiche'))
const InviaNotifiche = lazy(() => import('./pages/coord/InviaNotifiche'))
const CondividiApp = lazy(() => import('./pages/coord/CondividiApp'))
const Chiusura = lazy(() => import('./pages/coord/Chiusura'))
const Iscrizioni = lazy(() => import('./pages/coord/Iscrizioni'))
const Squadre = lazy(() => import('./pages/coord/Squadre'))
const GestioneGiochi = lazy(() => import('./pages/coord/GestioneGiochi'))
const StoricoClassifica = lazy(() => import('./pages/coord/StoricoClassifica'))
const GestioneHome = lazy(() => import('./pages/coord/GestioneHome'))
const GestioneArchivi = lazy(() => import('./pages/coord/GestioneArchivi'))
const GestionePensieri = lazy(() => import('./pages/coord/GestionePensieri'))

function Rotte() {
  const { caricamento, sessione, profilo, esci, iscritto, isCoordinatore } = useSessione()
  if (caricamento) return <Caricamento />
  if (!sessione)
    return (
      <Routes>
        <Route path="/come-installare" element={<div className="contenuto"><ComeInstallare /></div>} />
        <Route path="*" element={<Accesso />} />
      </Routes>
    )
  if (!profilo)
    return (
      <div className="centrato">
        <div className="logo-accesso"><Logo completo altezza={120} /></div>
        <div className="avviso errore">Il tuo profilo non è attivo. Chiedi al coordinatore di controllare il tuo inserimento.</div>
        <button className="pulsante pieno" onClick={esci}>Esci</button>
      </div>
    )
  // Primo accesso: l'iscrizione è obbligatoria (i coordinatori possono farla dal Profilo)
  if (!iscritto && !isCoordinatore)
    return (
      <Routes>
        <Route path="/come-installare" element={<div className="contenuto"><ComeInstallare /></div>} />
        <Route path="*" element={<div className="contenuto" style={{ paddingBottom: 32 }}><Iscrizione primoAccesso /></div>} />
      </Routes>
    )
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Oggi />} />
        <Route path="presenze" element={<Presenze />} />
        <Route path="segnala" element={<Segnala />} />
        <Route path="verifica" element={<Verifica />} />
        <Route path="avvisi" element={<Avvisi />} />
        <Route path="info" element={<Info />} />
        <Route path="info/programmi" element={<Programmi />} />
        <Route path="info/rubrica" element={<Rubrica />} />
        <Route path="info/laboratori" element={<Laboratori />} />
        <Route path="info/turni" element={<Turni />} />
        <Route path="info/giochi" element={<Giochi />} />
        <Route path="info/giochi/proponi/:slotId" element={<PropostaGioco />} />
        <Route path="info/giochi/modifica/:giocoId" element={<PropostaGioco />} />
        <Route path="info/classifica" element={<Classifica />} />
        <Route path="info/classifica/risultato" element={<InserisciRisultato />} />
        <Route path="info/cronometro" element={<Cronometro />} />
        <Route path="info/timer" element={<Timer />} />
        <Route path="info/dadi" element={<Dadi />} />
        <Route path="info/segnapunti" element={<Segnapunti />} />
        <Route path="info/sorteggio" element={<Sorteggio />} />
        <Route path="info/animazione/psicologo" element={<Psicologo />} />
        <Route path="info/animazione" element={<Animazione />} />
        <Route path="info/animazione/lupus" element={<Lupus />} />
        <Route path="info/animazione/infiltrato" element={<Infiltrato />} />
        <Route path="info/animazione/mimo" element={<Mimo />} />
        <Route path="info/animazione/parole-vietate" element={<ParoleVietate />} />
        <Route path="info/animazione/venti-domande" element={<VentiDomande />} />
        <Route path="info/animazione/capo-orchestra" element={<CapoOrchestra />} />
        <Route path="info/archivio-giochi" element={<Suspense fallback={<Caricamento />}><ArchivioGiochi /></Suspense>} />
        <Route path="info/animazione/quiz" element={<Suspense fallback={<Caricamento />}><Quiz /></Suspense>} />
        <Route path="info/animazione/tappabuchi" element={<Suspense fallback={<Caricamento />}><Tappabuchi /></Suspense>} />
        <Route path="info/quiz" element={<Navigate to="/info/animazione/quiz" replace />} />
        <Route path="info/tappabuchi" element={<Navigate to="/info/animazione/tappabuchi" replace />} />
        <Route path="info/animazione/indovinelli" element={<Suspense fallback={<Caricamento />}><Indovinelli /></Suspense>} />
        <Route path="info/animazione/disegna" element={<Suspense fallback={<Caricamento />}><Disegna /></Suspense>} />
        <Route path="info/animazione/vero-falso" element={<Suspense fallback={<Caricamento />}><VeroFalso /></Suspense>} />
        <Route path="info/animazione/suoni" element={<Suspense fallback={<Caricamento />}><Suoni /></Suspense>} />
        <Route path="info/animazione/nomi-cose-citta" element={<Suspense fallback={<Caricamento />}><NomiCose /></Suspense>} />
        <Route path="info/animazione/occhiolino" element={<Suspense fallback={<Caricamento />}><Occhiolino /></Suspense>} />
        <Route path="info/animazione/catena" element={<Suspense fallback={<Caricamento />}><Catena /></Suspense>} />
        <Route path="info/animazione/storia" element={<Suspense fallback={<Caricamento />}><Storia /></Suspense>} />
        <Route path="info/animazione/canzoni" element={<Suspense fallback={<Caricamento />}><Canzoni /></Suspense>} />
        <Route path="profilo" element={<Profilo />} />
        <Route path="profilo/iscrizione" element={<Iscrizione />} />
        <Route path="come-installare" element={<ComeInstallare />} />
        <Route path="coord" element={<Suspense fallback={<Caricamento />}><SoloCoordinatore /></Suspense>}>
          <Route index element={<Coordinatore />} />
          <Route path="utenti" element={<Utenti />} />
          <Route path="import" element={<ImportUtenti />} />
          <Route path="rubrica" element={<GestioneRubrica />} />
          <Route path="programmi" element={<GestioneProgrammi />} />
          <Route path="presenze" element={<GestionePresenze />} />
          <Route path="laboratori" element={<GestioneLaboratori />} />
          <Route path="turni" element={<GestioneTurni />} />
          <Route path="liste" element={<Liste />} />
          <Route path="segnalazioni" element={<GestioneSegnalazioni />} />
          <Route path="verifiche" element={<GestioneVerifiche />} />
          <Route path="notifiche" element={<InviaNotifiche />} />
          <Route path="condividi" element={<CondividiApp />} />
          <Route path="chiusura" element={<Chiusura />} />
          <Route path="iscrizioni" element={<Iscrizioni />} />
          <Route path="squadre" element={<Squadre />} />
          <Route path="giochi" element={<GestioneGiochi />} />
          <Route path="classifica" element={<StoricoClassifica />} />
          <Route path="home" element={<GestioneHome />} />
          <Route path="archivi" element={<GestioneArchivi />} />
          <Route path="pensieri" element={<GestionePensieri />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <HashRouter>
      <SessioneProvider>
        <Rotte />
      </SessioneProvider>
    </HashRouter>
  )
}
