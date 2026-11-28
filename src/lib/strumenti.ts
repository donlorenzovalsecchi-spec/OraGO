import { useEffect, useState } from 'react'

// Strumenti per gli animatori (cronometro, timer, dadi, segnapunti): funzionano senza rete e
// salvano lo stato solo su questo telefono, così non si perde cambiando pagina.

export interface SquadraStrumento { nome: string; colore: string }

export const SQUADRE_BASE: SquadraStrumento[] = [
  { nome: 'Gialli', colore: '#EAB308' },
  { nome: 'Rossi', colore: '#DC2626' },
  { nome: 'Verdi', colore: '#16A34A' },
  { nome: 'Blu', colore: '#2563EB' },
]
const ALTRI_COLORI = ['#9333EA', '#EA580C', '#0891B2', '#DB2777']

/** Le prime n squadre (dopo le quattro di base: Squadra 5, 6…) */
export function squadreIniziali(n: number): SquadraStrumento[] {
  return Array.from({ length: n }, (_, i) => SQUADRE_BASE[i] ?? { nome: `Squadra ${i + 1}`, colore: ALTRI_COLORI[(i - 4) % ALTRI_COLORI.length] })
}

export function leggi<T>(chiave: string, iniziale: T): T {
  try {
    const v = localStorage.getItem(`orago.strumenti.${chiave}`)
    return v ? (JSON.parse(v) as T) : iniziale
  } catch {
    return iniziale
  }
}
export function scrivi(chiave: string, valore: unknown) {
  try { localStorage.setItem(`orago.strumenti.${chiave}`, JSON.stringify(valore)) } catch { /* memoria piena o privata */ }
}

/** mm:ss,d (decimi) oppure h:mm:ss sopra l'ora */
export function formatoTempo(ms: number, decimi = true): string {
  const t = Math.max(0, ms)
  const h = Math.floor(t / 3600000)
  const m = Math.floor((t % 3600000) / 60000)
  const s = Math.floor((t % 60000) / 1000)
  const d = Math.floor((t % 1000) / 100)
  const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0')
  if (h) return `${h}:${mm}:${ss}`
  return decimi ? `${mm}:${ss},${d}` : `${mm}:${ss}`
}

/** Numero casuale da 1 a facce, con il generatore crittografico del telefono */
export function casuale(facce: number): number {
  const a = new Uint32Array(1)
  const limite = Math.floor(0x100000000 / facce) * facce
  do crypto.getRandomValues(a); while (a[0] >= limite)
  return (a[0] % facce) + 1
}

let audio: AudioContext | null = null
/** Suono di fine timer (tre bip) e vibrazione dove c'è */
export function suonaAllarme() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    audio ??= new Ctx()
    const ora = audio.currentTime
    for (let i = 0; i < 3; i++) {
      const o = audio.createOscillator(), g = audio.createGain()
      o.frequency.value = 880
      g.gain.setValueAtTime(0.0001, ora + i * 0.4)
      g.gain.exponentialRampToValueAtTime(0.5, ora + i * 0.4 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, ora + i * 0.4 + 0.3)
      o.connect(g).connect(audio.destination)
      o.start(ora + i * 0.4)
      o.stop(ora + i * 0.4 + 0.32)
    }
  } catch { /* audio non disponibile */ }
  navigator.vibrate?.([300, 150, 300, 150, 300])
}
/** Su iPhone l'audio va "sbloccato" con un tocco: si chiama all'avvio del timer */
export function preparaAudio() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    audio ??= new Ctx()
    if (audio.state === 'suspended') audio.resume()
  } catch { /* niente */ }
}

/** Tiene lo schermo acceso mentre un cronometro o un timer corre (dove il telefono lo permette) */
export function useSchermoAcceso(attivo: boolean) {
  useEffect(() => {
    if (!attivo || !('wakeLock' in navigator)) return
    let blocco: WakeLockSentinel | null = null
    let finito = false
    const chiedi = () => navigator.wakeLock.request('screen').then((b) => { if (finito) b.release(); else blocco = b }).catch(() => {})
    chiedi()
    const torna = () => document.visibilityState === 'visible' && chiedi()
    document.addEventListener('visibilitychange', torna)
    return () => { finito = true; blocco?.release().catch(() => {}); document.removeEventListener('visibilitychange', torna) }
  }, [attivo])
}

/** L'ora attuale, aggiornata ogni 100 ms finché qualcosa corre */
export function useTic(attivo: boolean) {
  const [adesso, setAdesso] = useState(() => Date.now())
  useEffect(() => {
    if (!attivo) return
    const id = setInterval(() => setAdesso(Date.now()), 100)
    return () => clearInterval(id)
  }, [attivo])
  return adesso
}
