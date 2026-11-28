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
import InArrivo from './pages/InArrivo'
const Coordinatore = lazy(() => import('./pages/coord/Coordinatore'))
const Utenti = lazy(() => import('./pages/coord/Utenti'))
const ImportUtenti = lazy(() => import('./pages/coord/ImportUtenti'))
const GestioneRubrica = lazy(() => import('./pages/coord/GestioneRubrica'))
const GestioneProgrammi = lazy(() => import('./pages/coord/GestioneProgrammi'))

function Rotte() {
  const { caricamento, sessione, profilo, esci } = useSessione()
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
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Oggi />} />
        <Route path="presenze" element={<InArrivo titolo="Presenze" fase="febbraio" />} />
        <Route path="segnala" element={<InArrivo titolo="Segnalazioni" fase="aprile" />} />
        <Route path="verifica" element={<InArrivo titolo="Verifica" fase="aprile" />} />
        <Route path="avvisi" element={<InArrivo titolo="Avvisi" fase="aprile" />} />
        <Route path="info" element={<Info />} />
        <Route path="info/programmi" element={<Programmi />} />
        <Route path="info/rubrica" element={<Rubrica />} />
        <Route path="info/laboratori" element={<InArrivo titolo="Laboratori" fase="febbraio" />} />
        <Route path="info/turni" element={<InArrivo titolo="Turni di servizio" fase="febbraio" />} />
        <Route path="profilo" element={<Profilo />} />
        <Route path="come-installare" element={<ComeInstallare />} />
        <Route path="coord" element={<Suspense fallback={<Caricamento />}><SoloCoordinatore /></Suspense>}>
          <Route index element={<Coordinatore />} />
          <Route path="utenti" element={<Utenti />} />
          <Route path="import" element={<ImportUtenti />} />
          <Route path="rubrica" element={<GestioneRubrica />} />
          <Route path="programmi" element={<GestioneProgrammi />} />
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
