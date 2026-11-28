// Preferenze locali dell'accesso (solo comodità del singolo telefono)
const K_MODO = 'orago.modo-accesso'
const K_PASSWORD = 'orago.password-impostata'
const K_NASCOSTO = 'orago.invito-password-nascosto'

const leggi = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const scrivi = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* archiviazione non disponibile */ } }

export const modoAccesso = (): 'codice' | 'password' => (leggi(K_MODO) === 'password' ? 'password' : 'codice')
export const salvaModoAccesso = (m: 'codice' | 'password') => scrivi(K_MODO, m)
export const passwordImpostata = () => leggi(K_PASSWORD) === '1'
export const segnaPasswordImpostata = () => { scrivi(K_PASSWORD, '1'); salvaModoAccesso('password') }
export const invitoNascosto = () => leggi(K_NASCOSTO) === '1'
export const nascondiInvito = () => scrivi(K_NASCOSTO, '1')
