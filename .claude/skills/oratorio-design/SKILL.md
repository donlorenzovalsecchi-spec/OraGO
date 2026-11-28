---
name: oratorio-design
description: Regole grafiche dell'app Oratorio Estivo 2027. Usala per ogni nuova schermata o componente (colori, font, spaziature, schede, pulsanti, badge di fascia, barra in basso, tono dei testi).
---

# Design dell'app Oratorio Estivo 2027

Stile pulito e moderno, vicino alle app che usa un adolescente, ma sobrio. Mobile first (375 px), usabile con una mano, tutto in italiano.

## Token (src/index.css)
Usa sempre le variabili CSS, mai colori scritti a mano nei componenti.

**L'app è sempre in modalità chiara**, qualunque sia l'impostazione del telefono (decisione di Don Lorenzo): niente `prefers-color-scheme: dark`. La colonna «Scuro» qui sotto è solo storica. L'Area coordinatore cambia solo lo sfondo centrale (`.app.area-coord`, verde acqua chiaro); testata, pulsanti e link restano blu.

| Variabile | Chiaro | Scuro | Uso |
|---|---|---|---|
| `--inchiostro` | #111827 | #F1F5F9 | testi |
| `--sfondo` | #F8FAFC | #0B1220 | fondo schermate |
| `--superficie` | #FFFFFF | #111A2E | schede |
| `--accento` | #2563EB | #2563EB | sfondo pulsanti principali (testo bianco) |
| `--accento-testo` | #1D4ED8 | #93C5FD | testi e icone in blu (link, voce attiva) |
| `--sole` / `--sole-tenue` | #F59E0B | | promemoria, verifica aperta (testo scuro sopra) |
| `--urgente` / `--urgente-testo` | #DC2626 | #FCA5A5 | urgenze ed errori |
| fasce | #15803D · #DB2777 · #7C3AED | | badge di fascia (colore preso da `fasce.colore`) |

Font: Plus Jakarta Sans (Google Fonts), testo base 16 px, titoli 800.

## Componenti (classi già pronte)
- `.scheda` (angoli 16 px, ombra leggera), `.scheda.promemoria` (giallo sole)
- `.pulsante` (+ `.secondario`, `.leggero`, `.pericolo`, `.piccolo`, `.pieno`): altezza minima 48 px
- `.icona-btn` 44×44 per azioni con sola icona: sempre `aria-label`
- `.campo` con `label` + input/select/textarea (font 16 px per evitare lo zoom su iPhone)
- `.badge` → usa `<BadgeFascia fascia={…} />` da `components/Comuni.tsx`, uguale ovunque
- `<Avatar>`, `<Messaggio tipo>`, `<Dialogo>` (foglio dal basso), `<Caricamento>`
- Barra in basso, 5 voci: Oggi · Presenze · Segnala · Info · Verifica. Non aggiungere voci: le nuove sezioni vanno in Info o nell'area coordinatore.
- Icone: solo `lucide-react`, tratto 1.8–2, dimensione 18–24.
- Logo: `<Logo />` (simbolo) o `<Logo completo />`; sempre nero.

## Tono dei testi
- Si dà del tu agli utenti, frasi brevi e concrete. Es. "Conferma le presenze entro mercoledì".
- Pulsanti con verbo: "Salva", "Invia segnalazione", "Ricevi il codice".
- Dopo ogni invio una conferma visibile (`<Messaggio tipo="ok">`).
- Errori in italiano e utili: passa sempre da `messaggioErrore()` in `lib/errori.ts`.
- Nessun nome di bambini nei testi di esempio.

## Movimento e accessibilità
Transizioni ≤ 200 ms, rispettare `prefers-reduced-motion`. Contrasto WCAG AA (4,5:1), focus visibile, target ≥ 44 px, solo modalità chiara.
