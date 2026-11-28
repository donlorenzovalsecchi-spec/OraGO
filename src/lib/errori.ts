/** Traduce in italiano i messaggi di errore più comuni */
export function messaggioErrore(e: unknown): string {
  const m = (e as { message?: string })?.message ?? String(e)
  if (/Database error saving new user|non presente nell'elenco/i.test(m))
    return "Questa email non è nell'elenco dell'Oratorio Estivo. Controlla di averla scritta bene o chiedi al coordinatore."
  if (/Token has expired|invalid.*otp|otp.*invalid/i.test(m)) return 'Codice non valido o scaduto. Richiedine uno nuovo.'
  if (/rate limit|too many/i.test(m)) return 'Troppe richieste in poco tempo. Aspetta qualche minuto e riprova.'
  if (/duplicate key.*email/i.test(m)) return 'Esiste già una persona con questa email.'
  if (/duplicate key.*codice_fiscale/i.test(m)) return 'Esiste già una persona con questo codice fiscale.'
  if (/codice_fiscale_check/i.test(m)) return 'Il codice fiscale deve avere 16 caratteri, lettere e numeri.'
  if (/Failed to fetch|NetworkError|network/i.test(m)) return 'Sei offline o la connessione è debole. Riprova appena hai rete.'
  return m
}
