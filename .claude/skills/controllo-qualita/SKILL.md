---
name: controllo-qualita
description: Controlli da fare prima di ogni pubblicazione dell'app (build, schermo 375 px, accessibilità AA, tre ruoli, nessun dato personale o segreto nel codice).
---

# Controllo qualità prima di pubblicare

1. `npm run build` e `npm run lint` senza errori.
2. Anteprima (`npx vite preview`) con Playwright a **375×760**, solo tema chiaro (anche con il telefono in modo scuro deve restare chiara): nessuno scorrimento orizzontale, nessun errore in console, testi leggibili.
3. Accessibilità AA: contrasto ≥ 4,5:1, ogni input ha la sua `label`, pulsanti-icona con `aria-label`, target ≥ 44 px, focus visibile.
4. Permessi provati con i tre ruoli (animatore, volontario, coordinatore) e con anon (vedi skill `supabase-db`). `get_advisors` security senza nuovi avvisi.
5. Privacy: CF e foto non visibili ad altri utenti; nessun cognome di bambini negli esempi; testi delle notifiche senza dati personali.
6. Sicurezza del repository: `git grep -nE "service_role|VAPID_PRIVATE|xkeysib|BEGIN PRIVATE"` deve essere vuoto; nessun `.env` committato; nessuna email o telefono reale nel codice o nelle migrazioni.
7. Offline: con rete disattivata, programmi e rubrica già aperti restano visibili.
8. Riepilogo per il coordinatore: cosa è cambiato, cosa deve fare a mano, come provarlo.
