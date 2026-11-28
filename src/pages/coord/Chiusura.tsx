import { useEffect, useState } from 'react'
import { CalendarCheck, ClipboardCheck, Eraser, ImageOff, Lock, ShieldAlert, Users } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { dataIt } from '../../lib/esporta'
import { scadenzaTesto } from '../../lib/date'
import { azzeraAttivita, cancellaDati, cancellaFoto, contaFoto, DATA_CANCELLAZIONE, esportaNote, esportaPresenze, esportaTotaliPresenze, esportaVerifiche, type EsitoAzzeramento, type EsitoCancellazione } from '../../lib/chiusura'
import { Dialogo, Messaggio } from '../../components/Comuni'

type Msg = { tipo: 'ok' | 'errore' | 'info'; testo: string } | null

/** Fine dell'esperienza: export finale, poi cancellazione di foto e dati personali */
export default function Chiusura() {
  const { fasce, fasceOrarie, settimane, ricarica } = useSessione()
  const [fineVerifiche, setFineVerifiche] = useState<string | null>(null)
  const [foto, setFoto] = useState<number | null>(null)
  const [occupato, setOccupato] = useState('')
  const [msg, setMsg] = useState<Msg>(null)
  const [conferma, setConferma] = useState('')
  const [dialogoFoto, setDialogoFoto] = useState(false)
  const [dialogoDati, setDialogoDati] = useState(false)
  const [esito, setEsito] = useState<EsitoCancellazione | null>(null)
  const [azzera, setAzzera] = useState('')
  const [dialogoAzzera, setDialogoAzzera] = useState(false)
  const [esitoAzzera, setEsitoAzzera] = useState<EsitoAzzeramento | null>(null)
  const [adesso] = useState(() => Date.now())
  const ultimoGiorno = settimane.length ? settimane[settimane.length - 1].fine : null
  const estateFinita = !!ultimoGiorno && adesso > Date.parse(ultimoGiorno + 'T23:59:59')

  useEffect(() => {
    supabase.from('questionari').select('chiusura').order('chiusura', { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => setFineVerifiche(data?.chiusura ?? null))
    contaFoto().then(setFoto).catch(() => setFoto(null))
  }, [])

  const verificheChiuse = !!fineVerifiche && adesso > Date.parse(fineVerifiche)

  async function esegui(nome: string, azione: () => Promise<number>, testo: (n: number) => string) {
    setOccupato(nome)
    setMsg(null)
    try {
      const n = await azione()
      setMsg({ tipo: 'ok', testo: testo(n) })
    } catch (e) {
      setMsg({ tipo: 'errore', testo: messaggioErrore(e) })
    } finally {
      setOccupato('')
    }
  }

  async function eliminaFoto() {
    setDialogoFoto(false)
    await esegui('foto', cancellaFoto, (n) => `Cancellate ${n} foto.`)
    contaFoto().then(setFoto).catch(() => {})
  }

  async function eseguiAzzera() {
    setDialogoAzzera(false)
    setOccupato('azzera')
    setMsg(null)
    try {
      setEsitoAzzera(await azzeraAttivita(azzera.trim().toUpperCase()))
      setAzzera('')
    } catch (e) {
      setMsg({ tipo: 'errore', testo: messaggioErrore(e) })
    } finally {
      setOccupato('')
    }
  }

  async function eliminaDati() {
    setDialogoDati(false)
    setOccupato('dati')
    setMsg(null)
    try {
      setEsito(await cancellaDati(conferma.trim().toUpperCase()))
      setConferma('')
      await ricarica()
    } catch (e) {
      setMsg({ tipo: 'errore', testo: messaggioErrore(e) })
    } finally {
      setOccupato('')
    }
  }

  return (
    <>
      <h1>Chiusura</h1>
      <p>A fine esperienza si scaricano presenze, verifiche e note, si azzerano le attività, poi si cancellano segnalazioni, foto e dati personali entro il <strong>{dataIt(DATA_CANCELLAZIONE)}</strong>. Fai i passi in ordine.</p>

      {msg && <Messaggio tipo={msg.tipo}>{msg.testo}</Messaggio>}

      <section className="scheda">
        <h2><CalendarCheck size={22} aria-hidden /> 1. Scarica i dati da conservare</h2>
        <p className="sotto">File CSV che si aprono con Excel. Conservali nell'archivio della parrocchia, non sul telefono.</p>
        <div className="pila">
          <button className="pulsante secondario" disabled={!!occupato}
            onClick={() => esegui('pres', () => esportaPresenze(fasce, fasceOrarie), (n) => `Scaricate ${n} presenze.`)}>
            <CalendarCheck size={20} aria-hidden /> {occupato === 'pres' ? 'Preparazione…' : 'Presenze (una riga per giorno)'}
          </button>
          <button className="pulsante secondario" disabled={!!occupato}
            onClick={() => esegui('tot', () => esportaTotaliPresenze(fasce), (n) => `Scaricati i totali di ${n} persone.`)}>
            <Users size={20} aria-hidden /> {occupato === 'tot' ? 'Preparazione…' : 'Totali per persona (per gli attestati)'}
          </button>
          <button className="pulsante secondario" disabled={!!occupato}
            onClick={() => esegui('note', esportaNote, (n) => `Scaricate ${n} note dei coordinatori.`)}>
            <Lock size={20} aria-hidden /> {occupato === 'note' ? 'Preparazione…' : 'Note dei coordinatori sugli animatori'}
          </button>
          <button className="pulsante secondario" disabled={!!occupato}
            onClick={() => esegui('ver', () => esportaVerifiche(fasce), (n) => `Scaricate ${n} risposte alle verifiche.`)}>
            <ClipboardCheck size={20} aria-hidden /> {occupato === 'ver' ? 'Preparazione…' : 'Verifiche (senza nomi)'}
          </button>
        </div>
        <p className="sotto" style={{ marginTop: 12 }}>L'elenco completo delle iscrizioni si scarica da Area coordinatore › Iscrizioni. Le segnalazioni non si esportano: riguardano i bambini e vanno solo cancellate.</p>
      </section>

      <section className="scheda">
        <h2><Eraser size={22} aria-hidden /> 2. Azzera le attività dell'estate</h2>
        {esitoAzzera ? (
          <Messaggio tipo="ok">Fatto. Tolte {esitoAzzera.presenze} presenze, {esitoAzzera.turni} turni, {esitoAzzera.giochi} giochi e {esitoAzzera.punteggi} punteggi.</Messaggio>
        ) : !estateFinita ? (
          <p>Si potrà fare dopo l'ultima settimana{ultimoGiorno ? ` (dal giorno dopo il ${dataIt(ultimoGiorno)})` : ''}.</p>
        ) : (
          <>
            <p>Toglie presenze, disponibilità, turni, laboratori, programmi, giochi, classifica, squadre, avvisi e note in home. Restano utenti, iscrizioni, note dei coordinatori, segnalazioni e verifiche. <strong>Non si può annullare.</strong></p>
            <div className="campo">
              <label htmlFor="ch-azzera">Per confermare scrivi AZZERA</label>
              <input id="ch-azzera" value={azzera} onChange={(e) => setAzzera(e.target.value)} autoComplete="off" autoCapitalize="characters" />
            </div>
            <button className="pulsante pericolo pieno" disabled={!!occupato || azzera.trim().toUpperCase() !== 'AZZERA'} onClick={() => setDialogoAzzera(true)}>
              {occupato === 'azzera' ? 'Azzeramento…' : 'Azzera le attività'}
            </button>
          </>
        )}
      </section>

      <section className="scheda">
        <h2><ImageOff size={22} aria-hidden /> 3. Cancella le foto</h2>
        <p>{foto === null ? 'Conteggio delle foto…' : foto === 0 ? 'Non ci sono foto salvate.' : `Ci sono ${foto} foto profilo salvate.`}</p>
        <button className="pulsante secondario" disabled={!!occupato || !foto} onClick={() => setDialogoFoto(true)}>
          <ImageOff size={20} aria-hidden /> {occupato === 'foto' ? 'Cancellazione…' : 'Cancella tutte le foto'}
        </button>
      </section>

      <section className="scheda">
        <h2><ShieldAlert size={22} aria-hidden /> 4. Cancella i dati personali</h2>
        {esito ? (
          <Messaggio tipo="ok">
            Fatto. Cancellati {esito.utenti} utenti, {esito.presenze} presenze, {esito.turni} turni, {esito.risposte} risposte e {esito.segnalazioni} segnalazioni.
            Resta solo il tuo profilo, senza codice fiscale, telefono e foto.
          </Messaggio>
        ) : !verificheChiuse ? (
          <p>Si potrà fare dopo la chiusura della verifica finale{fineVerifiche ? ` (${scadenzaTesto(fineVerifiche)})` : ''}.</p>
        ) : (
          <>
            <p>Cancella segnalazioni, risposte alle verifiche, iscrizioni, note dei coordinatori, presenze, turni, classifica, avvisi, numeri della rubrica e tutti gli utenti tranne te. <strong>Non si può annullare.</strong></p>
            <p className="sotto">Restano le impostazioni (fasce, settimane, liste, programmi, laboratori, domande), utili per il prossimo anno.</p>
            <div className="campo">
              <label htmlFor="ch-conferma">Per confermare scrivi CANCELLA</label>
              <input id="ch-conferma" value={conferma} onChange={(e) => setConferma(e.target.value)} autoComplete="off" autoCapitalize="characters" />
            </div>
            <button className="pulsante pericolo pieno" disabled={!!occupato || !!foto || conferma.trim().toUpperCase() !== 'CANCELLA'} onClick={() => setDialogoDati(true)}>
              {occupato === 'dati' ? 'Cancellazione…' : 'Cancella i dati personali'}
            </button>
            {!!foto && <p className="sotto" style={{ marginTop: 8 }}>Prima cancella le foto (passo 3).</p>}
          </>
        )}
      </section>

      {dialogoAzzera && (
        <Dialogo titolo="Azzerare le attività?" onChiudi={() => setDialogoAzzera(false)}>
          <p>Hai scaricato presenze e totali? Dopo questo passo non si possono più recuperare.</p>
          <div className="fila-pulsanti">
            <button className="pulsante pericolo" onClick={eseguiAzzera}>Sì, azzera</button>
            <button className="pulsante leggero" onClick={() => setDialogoAzzera(false)}>Annulla</button>
          </div>
        </Dialogo>
      )}
      {dialogoFoto && (
        <Dialogo titolo="Cancellare tutte le foto?" onChiudi={() => setDialogoFoto(false)}>
          <p>Le {foto} foto profilo verranno cancellate per sempre.</p>
          <div className="fila-pulsanti">
            <button className="pulsante pericolo" onClick={eliminaFoto}>Cancella le foto</button>
            <button className="pulsante leggero" onClick={() => setDialogoFoto(false)}>Annulla</button>
          </div>
        </Dialogo>
      )}
      {dialogoDati && (
        <Dialogo titolo="Ultima conferma" onChiudi={() => setDialogoDati(false)}>
          <p>Hai scaricato presenze e verifiche? Dopo questo passo i dati personali non si possono più recuperare.</p>
          <div className="fila-pulsanti">
            <button className="pulsante pericolo" onClick={eliminaDati}>Sì, cancella</button>
            <button className="pulsante leggero" onClick={() => setDialogoDati(false)}>Annulla</button>
          </div>
        </Dialogo>
      )}
    </>
  )
}
