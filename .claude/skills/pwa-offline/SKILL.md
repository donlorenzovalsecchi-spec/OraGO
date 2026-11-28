---
name: pwa-offline
description: Service worker, cache offline, installazione su Android e iPhone, aggiornamento alla nuova versione e notifiche Web Push (anche iOS).
---

# PWA, offline e notifiche

## Configurazione (`vite.config.ts`, vite-plugin-pwa)
- `registerType: 'prompt'`: il componente `AggiornamentoApp` mostra "È disponibile una nuova versione" con il pulsante Aggiorna.
- Precache: codice, CSS, simbolo, logo e icone (non `logo-originale.png`).
- Runtime cache `dati`: GET su `/rest/v1/` di Supabase, **NetworkFirst** (timeout 5 s) → programmi, rubrica, laboratori, turni, avvisi restano consultabili offline. Per le RPC di sola lettura usa `supabase.rpc(nome, args, { get: true })` così passano dalla cache.
- Runtime cache `foto`: URL firmati dello Storage, CacheFirst.
- Gli invii (POST/PATCH) richiedono rete: in caso di errore mostra "Sei offline…" (`messaggioErrore`).
- HashRouter: niente problemi di 404 su GitHub Pages.

## Installazione
Pagina `/come-installare` (accessibile anche senza accesso). iPhone: Safari › Condividi › Aggiungi alla schermata Home. Android: Chrome › Installa app.

## Notifiche push (fase 3)
- Web Push standard con chiavi VAPID. **Le chiavi le genera la Edge Function `notifiche` al primo uso** e le salva in `privato.chiavi_push` (schema non esposto, leggibile solo con service_role tramite `chiavi_push_leggi()` / `chiavi_push_salva()`). Il frontend chiede la chiave pubblica con `functions.invoke('notifiche', { body: { azione: 'chiave' } })`. Nessuna chiave nel repository.
- Service worker: `strategies: 'injectManifest'` con `src/sw.ts` (precache, cache dati/foto/font, `push` → notifica, `notificationclick` → apre `#/<link>`). `src/sw.ts` è escluso da `tsconfig.app.json`.
- Il permesso si chiede solo dopo un tocco sul pulsante "Attiva notifiche" (obbligatorio su iOS). Su iPhone serve iOS 16.4+ e app aperta dalla Home: se `navigator.standalone` è falso, rimanda a "Come installare".
- Iscrizioni in `push_iscrizioni` (una per dispositivo, endpoint univoco). La Edge Function `notifiche` (azioni `chiave`, `prova`, `invia`) verifica `is_coordinatore()`, salva in `notifiche`, invia e cancella le iscrizioni scadute (HTTP 404/410).
- Testo delle notifiche senza dati personali (compare a schermo bloccato).
