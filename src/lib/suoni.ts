// Ninna nanna dei suoni: versi e rumori generati dal telefono con la Web Audio API.
// Nessun file audio da scaricare (niente diritti, funziona senza rete). Sono «disegnati» col suono:
// riconoscibili, non registrazioni vere.

type Ctx = AudioContext
let ctx: Ctx | null = null
let uscita: GainNode | null = null

function audio(): { c: Ctx; out: GainNode } {
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  ctx ??= new C()
  if (ctx.state === 'suspended') void ctx.resume()
  if (!uscita) { uscita = ctx.createGain(); uscita.gain.value = 0.8; uscita.connect(ctx.destination) }
  return { c: ctx, out: uscita }
}

/** Ferma il suono in corso (staccando l'uscita) */
export function fermaSuono() {
  if (!ctx || !uscita) return
  uscita.disconnect()
  uscita = null
}

// ---------- mattoncini ----------
function tono(t: number, durata: number, freq: number | [number, number][], { tipo = 'sine' as OscillatorType, vol = 0.4, attacco = 0.01, rilascio = 0.05 } = {}) {
  const { c, out } = audio()
  const o = c.createOscillator(), g = c.createGain()
  o.type = tipo
  if (typeof freq === 'number') o.frequency.setValueAtTime(freq, t)
  else { o.frequency.setValueAtTime(freq[0][1], t); for (const [dt, f] of freq) o.frequency.linearRampToValueAtTime(f, t + dt) }
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + attacco)
  g.gain.setValueAtTime(vol, t + Math.max(attacco, durata - rilascio))
  g.gain.linearRampToValueAtTime(0.0001, t + durata)
  o.connect(g).connect(out)
  o.start(t); o.stop(t + durata + 0.02)
  return o
}

let bufRumore: AudioBuffer | null = null
function rumore(t: number, durata: number, { filtro = 'lowpass' as BiquadFilterType, freq = 1000, q = 1, vol = 0.4, attacco = 0.01, rilascio = 0.1, freqFine }: { filtro?: BiquadFilterType; freq?: number; q?: number; vol?: number; attacco?: number; rilascio?: number; freqFine?: number } = {}) {
  const { c, out } = audio()
  if (!bufRumore) {
    bufRumore = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const d = bufRumore.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const s = c.createBufferSource(); s.buffer = bufRumore; s.loop = true
  const f = c.createBiquadFilter(); f.type = filtro; f.frequency.setValueAtTime(freq, t); f.Q.value = q
  if (freqFine) f.frequency.exponentialRampToValueAtTime(freqFine, t + durata)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + attacco)
  g.gain.setValueAtTime(vol, t + Math.max(attacco, durata - rilascio))
  g.gain.linearRampToValueAtTime(0.0001, t + durata)
  s.connect(f).connect(g).connect(out)
  s.start(t, Math.random()); s.stop(t + durata + 0.02)
  return g
}

/** Modula il volume di un nodo (tremolo) */
function tremolo(nodo: GainNode, t: number, durata: number, hz: number, profondita = 1) {
  const { c } = audio()
  const lfo = c.createOscillator(), amp = c.createGain()
  lfo.frequency.value = hz; amp.gain.value = (nodo.gain.value || 0.3) * profondita
  lfo.connect(amp).connect(nodo.gain)
  lfo.start(t); lfo.stop(t + durata)
}

const ora = () => audio().c.currentTime + 0.05

// ---------- i suoni ----------
export interface Suono { nome: string; categoria: 'Animali' | 'Casa' | 'Strada' | 'Natura' | 'Festa e gioco'; durata: number; suona: () => void }

const s = (nome: string, categoria: Suono['categoria'], durata: number, suona: (t: number) => void): Suono =>
  ({ nome, categoria, durata, suona: () => suona(ora()) })

export const SUONI: Suono[] = [
  // ----- Animali -----
  s('Cuculo', 'Animali', 3, (t) => { for (let i = 0; i < 3; i++) { tono(t + i * 0.9, 0.28, 740, { vol: 0.35, attacco: 0.03 }); tono(t + i * 0.9 + 0.32, 0.4, 590, { vol: 0.35, attacco: 0.03 }) } }),
  s('Gufo', 'Animali', 2.6, (t) => { tono(t, 0.35, [[0, 380], [0.35, 360]], { vol: 0.35, attacco: 0.08 }); tono(t + 0.6, 0.25, 380, { vol: 0.3, attacco: 0.06 }); tono(t + 1, 0.8, [[0, 400], [0.8, 340]], { vol: 0.35, attacco: 0.1, rilascio: 0.3 }) }),
  s('Uccellino che cinguetta', 'Animali', 2.5, (t) => { for (let i = 0; i < 10; i++) { const a = t + i * 0.22 + (i % 3) * 0.03; tono(a, 0.09, [[0, 3200 + (i % 4) * 300], [0.09, 4600]], { vol: 0.2, attacco: 0.005, rilascio: 0.03 }) } }),
  s('Zanzara', 'Animali', 3, (t) => { const o = tono(t, 3, 620, { tipo: 'sawtooth', vol: 0.18, attacco: 0.6, rilascio: 0.8 }); const { c } = audio(); const l = c.createOscillator(), a = c.createGain(); l.frequency.value = 0.8; a.gain.value = 40; l.connect(a).connect(o.frequency); l.start(t); l.stop(t + 3) }),
  s('Ape', 'Animali', 3, (t) => { const o = tono(t, 3, 210, { tipo: 'sawtooth', vol: 0.12, attacco: 0.4, rilascio: 0.6 }); const { c } = audio(); const l = c.createOscillator(), a = c.createGain(); l.frequency.value = 6; a.gain.value = 12; l.connect(a).connect(o.frequency); l.start(t); l.stop(t + 3) }),
  s('Grillo', 'Animali', 3, (t) => { for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) tono(t + i * 0.42 + k * 0.035, 0.025, 4400, { vol: 0.15, attacco: 0.003, rilascio: 0.01 }) }),
  s('Rana', 'Animali', 2.5, (t) => { for (let i = 0; i < 3; i++) { const g = rumore(t + i * 0.7, 0.3, { filtro: 'bandpass', freq: 450, q: 4, vol: 0.6, attacco: 0.02, rilascio: 0.08 }); tremolo(g, t + i * 0.7, 0.3, 28) ; tono(t + i * 0.7, 0.3, [[0, 140], [0.3, 110]], { tipo: 'square', vol: 0.08 }) } }),
  s('Gatto che miagola', 'Animali', 1.6, (t) => { tono(t, 1.1, [[0, 520], [0.35, 880], [1.1, 560]], { tipo: 'sawtooth', vol: 0.12, attacco: 0.08, rilascio: 0.3 }); tono(t, 1.1, [[0, 1040], [0.35, 1760], [1.1, 1120]], { vol: 0.05, attacco: 0.1, rilascio: 0.3 }) }),
  s('Pulcino', 'Animali', 2.4, (t) => { for (let i = 0; i < 6; i++) tono(t + i * 0.38, 0.14, [[0, 3600], [0.14, 2600]], { vol: 0.2, attacco: 0.01, rilascio: 0.04 }) }),
  s('Mucca', 'Animali', 2.2, (t) => { tono(t, 1.8, [[0, 150], [0.4, 175], [1.8, 120]], { tipo: 'sawtooth', vol: 0.18, attacco: 0.2, rilascio: 0.6 }); rumore(t, 1.8, { filtro: 'bandpass', freq: 500, q: 2, vol: 0.05, attacco: 0.2, rilascio: 0.6 }) }),
  s('Pecora', 'Animali', 1.8, (t) => { const o = tono(t, 1.2, [[0, 330], [1.2, 300]], { tipo: 'sawtooth', vol: 0.14, attacco: 0.05, rilascio: 0.3 }); const { c } = audio(); const l = c.createOscillator(), a = c.createGain(); l.frequency.value = 9; a.gain.value = 18; l.connect(a).connect(o.frequency); l.start(t); l.stop(t + 1.2) }),
  // ----- Casa -----
  s('Campanello di casa', 'Casa', 2.2, (t) => { tono(t, 1, 660, { vol: 0.35, rilascio: 0.9 }); tono(t + 0.6, 1.4, 523, { vol: 0.35, rilascio: 1.3 }) }),
  s('Telefono che squilla', 'Casa', 3, (t) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 20; i++) { const a = t + k * 1.5 + i * 0.05; tono(a, 0.025, 440, { vol: 0.18, attacco: 0.002, rilascio: 0.005 }); tono(a, 0.025, 480, { vol: 0.18, attacco: 0.002, rilascio: 0.005 }) } }),
  s('Sveglia', 'Casa', 3, (t) => { for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) tono(t + k * 0.7 + i * 0.09, 0.06, 2000, { tipo: 'square', vol: 0.16, attacco: 0.003, rilascio: 0.01 }) }),
  s('Orologio: tic-tac', 'Casa', 3, (t) => { for (let i = 0; i < 6; i++) rumore(t + i * 0.5, 0.03, { filtro: 'bandpass', freq: i % 2 ? 2400 : 3400, q: 8, vol: 0.9, attacco: 0.001, rilascio: 0.02 }) }),
  s('Goccia d\'acqua', 'Casa', 2.4, (t) => { for (let i = 0; i < 4; i++) tono(t + i * 0.6, 0.12, [[0, 700], [0.12, 1600]], { vol: 0.35, attacco: 0.003, rilascio: 0.08 }) }),
  s('Bollitore che fischia', 'Casa', 3, (t) => { tono(t, 3, [[0, 1100], [2, 1700], [3, 1750]], { vol: 0.12, attacco: 1, rilascio: 0.3 }); rumore(t, 3, { filtro: 'highpass', freq: 3000, vol: 0.05, attacco: 0.8 }) }),
  s('Battito del cuore', 'Casa', 3, (t) => { for (let i = 0; i < 4; i++) { tono(t + i * 0.75, 0.12, [[0, 70], [0.12, 45]], { vol: 0.9, attacco: 0.005, rilascio: 0.08 }); tono(t + i * 0.75 + 0.2, 0.1, [[0, 60], [0.1, 40]], { vol: 0.6, attacco: 0.005, rilascio: 0.07 }) } }),
  s('Porta che cigola', 'Casa', 2.4, (t) => { const o = tono(t, 2, [[0, 300], [1, 520], [2, 380]], { tipo: 'sawtooth', vol: 0.1, attacco: 0.2, rilascio: 0.4 }); const { c } = audio(); const l = c.createOscillator(), a = c.createGain(); l.frequency.value = 23; a.gain.value = 60; l.connect(a).connect(o.frequency); l.start(t); l.stop(t + 2) }),
  // ----- Strada -----
  s('Ambulanza', 'Strada', 3.2, (t) => { for (let i = 0; i < 8; i++) tono(t + i * 0.4, 0.4, i % 2 ? 770 : 960, { tipo: 'triangle', vol: 0.25, attacco: 0.02, rilascio: 0.02 }) }),
  s('Sirena della polizia', 'Strada', 3, (t) => { tono(t, 3, [[0, 600], [1, 1300], [2, 600], [3, 1300]], { tipo: 'triangle', vol: 0.22, attacco: 0.1, rilascio: 0.2 }) }),
  s('Clacson', 'Strada', 1.8, (t) => { for (const [a, d] of [[0, 0.35], [0.5, 0.9]]) { tono(t + a, d, 400, { tipo: 'square', vol: 0.08, attacco: 0.01, rilascio: 0.03 }); tono(t + a, d, 500, { tipo: 'square', vol: 0.08, attacco: 0.01, rilascio: 0.03 }) } }),
  s('Treno a vapore', 'Strada', 3.4, (t) => { for (let i = 0; i < 8; i++) rumore(t + i * 0.28, 0.2, { filtro: 'bandpass', freq: 1800, q: 1, vol: i % 2 ? 0.25 : 0.4, attacco: 0.01, rilascio: 0.15 }); tono(t + 2.3, 1, 680, { vol: 0.15, attacco: 0.05, rilascio: 0.3 }); tono(t + 2.3, 1, 850, { vol: 0.12, attacco: 0.05, rilascio: 0.3 }) }),
  s('Elicottero', 'Strada', 3, (t) => { const g = rumore(t, 3, { filtro: 'lowpass', freq: 400, vol: 0.7, attacco: 0.5, rilascio: 0.5 }); tremolo(g, t, 3, 11) }),
  s('Fischietto dell\'arbitro', 'Strada', 2, (t) => { for (const [a, d] of [[0, 0.25], [0.4, 0.25], [0.8, 0.9]]) { const o = tono(t + a, d, 2800, { vol: 0.15, attacco: 0.01, rilascio: 0.05 }); const { c } = audio(); const l = c.createOscillator(), m = c.createGain(); l.frequency.value = 40; m.gain.value = 180; l.connect(m).connect(o.frequency); l.start(t + a); l.stop(t + a + d) } }),
  // ----- Natura -----
  s('Pioggia', 'Natura', 3.5, (t) => { rumore(t, 3.5, { filtro: 'highpass', freq: 1500, vol: 0.18, attacco: 0.5, rilascio: 0.8 }); for (let i = 0; i < 30; i++) rumore(t + Math.random() * 3.2, 0.02, { filtro: 'bandpass', freq: 3000 + Math.random() * 3000, q: 3, vol: 0.5, attacco: 0.001, rilascio: 0.015 }) }),
  s('Tuono', 'Natura', 4, (t) => { rumore(t, 0.25, { filtro: 'lowpass', freq: 2500, vol: 0.6, attacco: 0.005, rilascio: 0.2 }); const g = rumore(t + 0.15, 3.6, { filtro: 'lowpass', freq: 200, freqFine: 60, vol: 0.9, attacco: 0.05, rilascio: 2.6 }); tremolo(g, t + 0.15, 3.6, 3, 0.5) }),
  s('Vento', 'Natura', 4, (t) => { rumore(t, 4, { filtro: 'bandpass', freq: 400, freqFine: 1200, q: 6, vol: 1.2, attacco: 1.2, rilascio: 1.5 }) }),
  s('Onde del mare', 'Natura', 5, (t) => { rumore(t, 2.4, { filtro: 'lowpass', freq: 600, freqFine: 2500, vol: 0.45, attacco: 1.4, rilascio: 0.9 }); rumore(t + 2.3, 2.6, { filtro: 'lowpass', freq: 600, freqFine: 2200, vol: 0.4, attacco: 1.5, rilascio: 1 }) }),
  s('Fuoco che scoppietta', 'Natura', 3.5, (t) => { rumore(t, 3.5, { filtro: 'lowpass', freq: 500, vol: 0.12, attacco: 0.3, rilascio: 0.5 }); for (let i = 0; i < 25; i++) rumore(t + Math.random() * 3.3, 0.015, { filtro: 'highpass', freq: 2000, vol: 0.4, attacco: 0.001, rilascio: 0.01 }) }),
  // ----- Festa e gioco -----
  s('Campane della chiesa', 'Festa e gioco', 4, (t) => { [392, 330, 294, 262].forEach((f, i) => { for (const [k, v] of [[1, 0.3], [2.4, 0.12], [3, 0.08], [4.2, 0.05]] as const) tono(t + i * 0.75, 2.2, f * k, { vol: v, attacco: 0.005, rilascio: 2 }) }) }),
  s('Applausi', 'Festa e gioco', 3, (t) => { for (let i = 0; i < 90; i++) rumore(t + Math.random() * 2.6, 0.03, { filtro: 'bandpass', freq: 1200 + Math.random() * 1500, q: 1.5, vol: 0.35, attacco: 0.002, rilascio: 0.025 }) }),
  s('Pallone che rimbalza', 'Festa e gioco', 2.6, (t) => { let a = 0, d = 0.55; for (let i = 0; i < 8; i++) { tono(t + a, 0.08, [[0, 160], [0.08, 80]], { vol: 0.8 * (1 - i / 9), attacco: 0.002, rilascio: 0.06 }); rumore(t + a, 0.04, { filtro: 'lowpass', freq: 900, vol: 0.4 * (1 - i / 9), attacco: 0.002, rilascio: 0.03 }); a += d; d *= 0.72 } }),
  s('Palloncino che scoppia', 'Festa e gioco', 1.2, (t) => { rumore(t, 0.25, { filtro: 'highpass', freq: 600, vol: 0.6, attacco: 0.001, rilascio: 0.22 }); tono(t, 0.15, [[0, 120], [0.15, 50]], { vol: 0.35, attacco: 0.001, rilascio: 0.12 }) }),
  s('Fuochi d\'artificio', 'Festa e gioco', 4, (t) => { for (let i = 0; i < 2; i++) { const a = t + i * 1.8; tono(a, 0.9, [[0, 900], [0.9, 2600]], { vol: 0.08, attacco: 0.05, rilascio: 0.1 }); rumore(a + 0.9, 1, { filtro: 'lowpass', freq: 1800, freqFine: 200, vol: 0.9, attacco: 0.003, rilascio: 0.9 }) } }),
  s('Raggio laser', 'Festa e gioco', 2, (t) => { for (let i = 0; i < 3; i++) tono(t + i * 0.45, 0.3, [[0, 2200], [0.3, 300]], { tipo: 'square', vol: 0.15, attacco: 0.005, rilascio: 0.05 }) }),
  s('Livello superato (videogioco)', 'Festa e gioco', 1.8, (t) => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tono(t + i * 0.12, i === 5 ? 0.5 : 0.11, f, { tipo: 'square', vol: 0.15, attacco: 0.005, rilascio: 0.03 })) }),
  s('Game over (videogioco)', 'Festa e gioco', 2.2, (t) => { [494, 466, 440, 415].forEach((f, i) => tono(t + i * 0.35, i === 3 ? 0.9 : 0.3, f, { tipo: 'square', vol: 0.15, attacco: 0.005, rilascio: 0.05 })) }),
  s('Carillon (ninna nanna)', 'Festa e gioco', 4.4, (t) => { [659, 659, 784, 659, 659, 784, 659, 784, 1047, 988, 880, 880, 784].forEach((f, i) => { tono(t + i * 0.32, 0.6, f, { vol: 0.18, attacco: 0.003, rilascio: 0.55 }); tono(t + i * 0.32, 0.6, f * 2, { vol: 0.04, attacco: 0.003, rilascio: 0.5 }) }) }),
]
