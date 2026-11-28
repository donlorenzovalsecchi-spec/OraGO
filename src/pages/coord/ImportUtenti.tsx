import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, FileUp } from 'lucide-react'
import { useSessione } from '../../context/Sessione'
import { supabase } from '../../lib/supabase'
import { messaggioErrore } from '../../lib/errori'
import { COLONNE, leggiFile, modelloCsv, validaRighe, type RigaImport } from '../../lib/importUtenti'
import type { Profilo } from '../../lib/tipi'
import { Messaggio } from '../../components/Comuni'

export default function ImportUtenti() {
  const { fasce } = useSessione()
  const [righe, setRighe] = useState<RigaImport[] | null>(null)
  const [errore, setErrore] = useState('')
  const [esito, setEsito] = useState('')
  const [invio, setInvio] = useState(false)

  async function scegli(file?: File) {
    if (!file) return
    setErrore('')
    setEsito('')
    try {
      const [dati, esistenti] = await Promise.all([leggiFile(file), supabase.from('profili').select('*')])
      if (esistenti.error) throw esistenti.error
      if (!dati.length) throw new Error('Il file è vuoto o manca la riga di intestazione.')
      setRighe(validaRighe(dati, fasce, esistenti.data as Profilo[]))
    } catch (e) {
      setErrore(messaggioErrore(e))
    }
  }

  async function importa() {
    if (!righe) return
    const buone = righe.filter((r) => r.errori.length === 0)
    setInvio(true)
    const dati = (r: RigaImport) => {
      const { nome, cognome, email, codice_fiscale, telefono, tipo, fascia_id } = r
      return { nome, cognome, email, codice_fiscale, telefono, tipo, fascia_id }
    }
    try {
      const nuoveRighe = buone.filter((r) => !r.esistente)
      if (nuoveRighe.length) {
        const { error } = await supabase.from('profili').insert(nuoveRighe.map(dati))
        if (error) throw error
      }
      // Per chi c'è già aggiorna solo i campi compilati nel file, senza cancellare gli altri
      for (const r of buone.filter((x) => x.esistente)) {
        const campi = Object.fromEntries(Object.entries(dati(r)).filter(([, v]) => v !== null && v !== ''))
        const { error } = await supabase.from('profili').update(campi).eq('email', r.email)
        if (error) throw new Error(`Riga ${r.riga}: ${messaggioErrore(error)}`)
      }
    } catch (e) {
      setInvio(false)
      return setErrore(messaggioErrore(e))
    }
    setInvio(false)
    const nuove = buone.filter((r) => !r.esistente).length
    setEsito(`Importazione completata: ${nuove} nuovi utenti, ${buone.length - nuove} aggiornati.`)
    setRighe(null)
  }

  function scaricaModello() {
    const url = URL.createObjectURL(new Blob(['﻿' + modelloCsv()], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'modello-utenti.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const conErrori = righe?.filter((r) => r.errori.length) ?? []
  const valide = (righe?.length ?? 0) - conErrori.length

  return (
    <>
      <h1>Importa utenti</h1>
      <div className="scheda">
        <p>Carica un file <strong>Excel (.xlsx)</strong> o <strong>CSV</strong> con una riga di intestazione e queste colonne:</p>
        <p><code>{COLONNE.join(', ')}</code></p>
        <ul className="sotto" style={{ paddingLeft: 20 }}>
          <li><strong>tipo</strong>: animatore o volontario (vuoto = animatore)</li>
          <li><strong>fascia</strong>: 1-2, 3-5 oppure medie (vuoto = nessuna)</li>
          <li>Se l'email esiste già, i dati della persona vengono aggiornati.</li>
        </ul>
        <div className="fila-pulsanti">
          <label className="pulsante">
            <FileUp size={20} aria-hidden /> Scegli il file
            <input type="file" accept=".csv,.xlsx,text/csv" hidden onChange={(e) => { scegli(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          <button className="pulsante secondario" onClick={scaricaModello}><Download size={20} aria-hidden /> Modello CSV</button>
        </div>
      </div>
      <Messaggio tipo="errore">{errore}</Messaggio>
      <Messaggio tipo="ok">{esito}</Messaggio>
      {esito && <p><Link to="/coord/utenti">Vai agli utenti</Link></p>}

      {righe && (
        <div className="scheda">
          <h2>Anteprima</h2>
          <p>{righe.length} righe lette: <strong>{valide} pronte</strong>{conErrori.length > 0 && <>, <strong style={{ color: 'var(--urgente-testo)' }}>{conErrori.length} con errori</strong> (non verranno importate)</>}.</p>
          {conErrori.length > 0 && (
            <ul className="lista" style={{ marginBottom: 12 }}>
              {conErrori.map((r) => (
                <li key={r.riga}>
                  <strong>Riga {r.riga}</strong> {r.nome} {r.cognome}: {r.errori.join('; ')}
                </li>
              ))}
            </ul>
          )}
          <div className="tabella-wrap">
            <table className="tabella">
              <thead><tr><th>Riga</th><th>Cognome</th><th>Nome</th><th>Email</th><th>Tipo</th><th>Fascia</th><th></th></tr></thead>
              <tbody>
                {righe.filter((r) => !r.errori.length).map((r) => (
                  <tr key={r.riga}>
                    <td>{r.riga}</td><td>{r.cognome}</td><td>{r.nome}</td><td>{r.email}</td><td>{r.tipo}</td>
                    <td>{fasce.find((f) => f.id === r.fascia_id)?.nome ?? '—'}</td>
                    <td>{r.esistente ? 'aggiorna' : 'nuovo'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="fila-pulsanti" style={{ marginTop: 12 }}>
            <button className="pulsante" disabled={invio || valide === 0} onClick={importa}>{invio ? 'Importazione…' : `Importa ${valide} utenti`}</button>
            <button className="pulsante leggero" onClick={() => setRighe(null)}>Annulla</button>
          </div>
        </div>
      )}
    </>
  )
}
