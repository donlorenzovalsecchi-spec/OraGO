---
name: deploy
description: Pubblicazione su GitHub Pages, deploy delle Edge Function, variabili e secrets (VAPID, Brevo), rate limit email e riattivazione di Supabase dopo la pausa.
---

# Pubblicazione e manutenzione

## GitHub Pages
- Workflow `.github/workflows/deploy.yml`: a ogni push su `main` esegue `npm ci`, `npm run build` con `BASE_PATH=/<nome-repo>/` e pubblica `dist/` su Pages.
- Una tantum il coordinatore deve impostare: GitHub › Settings › Pages › Source = **GitHub Actions**.
- URL: `https://donlorenzovalsecchi-spec.github.io/<nome-repo>/`.
- Variabili pubbliche (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) hanno un valore di default in `src/lib/supabase.ts`; si possono sovrascrivere da Settings › Secrets and variables › Actions › Variables.

## Segreti: MAI nel repository
| Segreto | Dove va |
|---|---|
| Chiave SMTP Brevo | Supabase › Authentication › Emails › SMTP Settings |
| Chiavi VAPID | generate dalla Edge Function `notifiche`, salvate nello schema `privato` del database: nessuna azione manuale |
| service_role Supabase | non serve all'app; mai nel frontend |
Indica sempre al coordinatore dove inserirli, non chiederglieli in chat.

## Email di accesso (Brevo)
1. Supabase › Authentication › Emails › SMTP: host `smtp-relay.brevo.com`, porta 587, utente e chiave SMTP di Brevo, mittente "Oratorio Estivo 2027".
2. Template "Magic Link" deve contenere il codice: `{{ .Token }}` (vedi `docs/configurazione.md`).
3. Authentication › Rate Limits: email inviate all'ora da 30 a ~150 per il giorno del primo accesso.
4. Authentication › Providers › Email: lunghezza OTP 6 cifre, scadenza 3600 s.

## Edge Function
Deploy con il connettore Supabase (`deploy_edge_function`), codice in `supabase/functions/<nome>/index.ts`.

## Pausa del piano Free
Dopo 7 giorni di inattività il progetto va in pausa (dati salvi). Riattivarlo dalla dashboard a fine maggio 2027 e prima di ogni prova.
