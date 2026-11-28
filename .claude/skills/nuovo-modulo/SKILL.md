---
name: nuovo-modulo
description: Struttura e checklist per aggiungere o modificare una funzionalità dell'app (presenze, segnalazioni, laboratori, turni, verifiche, notifiche…).
---

# Aggiungere un modulo

## Struttura
- `src/pages/<Modulo>.tsx`: vista di animatori e volontari
- `src/pages/coord/<GestioneModulo>.tsx`: vista coordinatore (caricata con `lazy` in `App.tsx`, dentro `<SoloCoordinatore>`)
- `src/lib/<modulo>.ts`: accesso ai dati (query Supabase), tipi in `src/lib/tipi.ts`
- migrazione in `supabase/migrations/` (vedi skill `supabase-db`)
- rotta in `App.tsx`; voce in `pages/Info.tsx` o `pages/coord/Coordinatore.tsx`. La barra in basso non cambia.

## Dati di sessione
`useSessione()` dà `profilo`, `fasce`, `settimane`, `isCoordinatore`, `isAdulto`. Date sempre nel fuso Europe/Rome con `lib/date.ts`.

## Checklist prima di chiudere
- [ ] RLS provata con i tre ruoli
- [ ] Le liste (categorie, servizi, domande…) si gestiscono dall'app: aggiungi, rinomina, disattiva
- [ ] Vista coordinatore con filtro per fascia (e animatori/volontari dove serve)
- [ ] Export CSV dove il BRIEF lo chiede (skill `import-export`)
- [ ] Offline: se è consultazione, le GET passano dalla cache `dati` (skill `pwa-offline`)
- [ ] Conferma visibile dopo ogni invio, errori con `messaggioErrore()`
- [ ] Privacy: niente cognomi di bambini, CF visibile solo ai coordinatori
- [ ] Skill `controllo-qualita` superata
