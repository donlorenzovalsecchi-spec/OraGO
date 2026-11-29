# OraGO – App animatori Oratorio Estivo 2027

PWA (React + Vite + TypeScript) per ~150 animatori e ~50 volontari dell'Oratorio Estivo 2027 della Pastorale Giovanile di Luino (9 giugno – 9 luglio 2027). Specifiche complete: `docs/BRIEF.md`. Configurazioni manuali: `docs/configurazione.md`.

## Stack
- Frontend statico su GitHub Pages (HashRouter, `vite-plugin-pwa`), deploy con `.github/workflows/deploy.yml`.
- Backend Supabase, progetto **OraGO** (ref `owqmvpozmmrbyuyzpcfj`, eu-central-1, piano Free): Auth con codice email a 6 cifre, Postgres con RLS, Storage (bucket privato `foto`), Edge Functions per le push.
- Email via Brevo (SMTP esterno di Supabase).

## Comandi
- `npm run dev` · `npm run build` · `npm run lint` · `npx vite preview`

## Skill di progetto (`.claude/skills/`)
Usale sempre: `oratorio-design` (UI), `supabase-db` (database), `nuovo-modulo` (funzionalità), `import-export`, `pwa-offline`, `deploy`, `controllo-qualita` (prima di pubblicare).

## Regole di lavoro
- Tutto in italiano: interfaccia, commenti, nomi di tabelle e componenti.
- Chiavi segrete (SMTP Brevo, VAPID privata, service_role) mai nel repository né in `.env` committati: indica al coordinatore dove inserirle (dashboard Supabase o impostazioni GitHub).
- Il repository è pubblico: nessun dato personale (email, telefoni, CF) nel codice o nelle migrazioni.
- Modifiche al database solo con file in `supabase/migrations/`, applicati con il connettore Supabase.
- Alla fine di ogni fase: riepilogo di cosa è stato fatto, cosa deve fare il coordinatore a mano, come provarlo.

## Stato delle fasi
- [x] Fase 1 – Base: accesso con codice, profili e foto, utenti e import Excel/CSV, rubrica con ambiti, programmi, PWA e guida all'installazione.
- [x] Fase 2 – Organizzazione: presenze con scadenza e promemoria, laboratori, turni, import turni, liste servizi/fasce orarie, griglia presenze con export.
- [x] Accesso rapido: password scelta dopo il primo codice, salvata dal portachiavi del telefono (Face ID/impronta). Il codice via email resta per primo accesso e password dimenticata.
- [x] Fase 3 – Ascolto: segnalazioni (Buone azioni), verifiche settimanale e finale, notifiche push (Edge Function `notifiche`, chiavi VAPID nello schema `privato`), area coordinatore con filtri ed export.
- [x] Navigazione: tasto indietro in testata nelle pagine annidate (`src/lib/navigazione.ts`), indietro del telefono e scorrimento dal bordo su iPhone.
- [x] Foto: "Scatta foto" (fotocamera del telefono) o "Dalla galleria", nel profilo e in Area coordinatore › Utenti (`SceltaFoto`).
- [x] Preparazione fasi 4–6: Area coordinatore › Condividi l'app (QR code e locandina A4 stampabile) e › Chiusura (export presenze, totali per persona, verifiche senza nomi; cancellazione foto via Storage API e poi `chiusura_cancella_dati('CANCELLA')`, solo dopo la chiusura della verifica finale).
- [x] Iscrizione al primo accesso (`anagrafiche`, `disponibilita`, pagina `Iscrizione`) obbligatoria per animatori e volontari; disponibilità mostrata in Presenze; Area coordinatore › Iscrizioni e › Squadre (`squadre`, `squadre_animatori`).
- [x] Giochi e classifica (con buone azioni: punti dei soli coordinatori, `categoria` in `punteggi`, premio settimanale di 400 punti calcolato nell'app a settimana finita, a pari merito a tutte): slot del coordinatore, proposte degli animatori con approvazione (campo libero controllato nel DB), tipi di gioco con punti, classifica unica con il totale di tutte le fasce (squadre predefinite Gialli, Rossi, Verdi, Blu in ogni fascia, sommate per nome; `unisciSquadre`) con parimerito (1, 1, 3), penalità/bonus, segnapunti autorizzati, storico (`punteggi_storico`). Giochi approvati nel programma.
- [x] Home: note fissate dal coordinatore per ruolo, fascia e squadra (RLS `contenuto_per`), con notifica push facoltativa ai soli destinatari (azione `nota_home` della Edge Function `notifiche`, titolo nascosto se riservata), impegni del giorno (giochi, laboratori, servizi), scheda "Prima volta?" chiudibile. Note riservate dei coordinatori sugli animatori (`note_animatori`).
- [x] Strumenti per animare (Info): cronometro e timer singoli o per squadra, dadi, segnapunti di manche (in `localStorage`, `src/lib/strumenti.ts`); archivi `archivio_giochi`, `domande_quiz`, `prove_rapide` con contenuti originali (niente copie da Qumran: solo link), filtri per età e tipo, import CSV/Excel in Area coordinatore › Archivi, "Prendi un gioco dall'archivio" nella proposta.
- [x] Sorteggio squadre (Info › Strumenti), materiale dei giochi come checklist (`ChecklistMateriale`, spunte solo sul telefono), pensiero del giorno in Oggi (`pensieri_giorno`, Area coordinatore › Pensiero del giorno), tasto "Chiama" per le urgenze in alto in Oggi (`impostazioni`, numero solo nel DB, si imposta in › Note in home). Idee rimandate: `docs/da-fare.md`.
- [x] Archivio giochi: i giochi degli animatori approvati entrano da soli in `archivio_giochi` (trigger `giochi_approvati_in_archivio`, tipologia «Proposte degli animatori», nessun nome) e restano dopo la chiusura; altri giochi riscritti da tre raccolte di oratori. Barra di stato su iPhone: bianca in modo chiaro, `black-translucent` con fascia scura (`--barra-stato`) in modo scuro, scelta all'avvio in `index.html`. Foto ingrandibile in Area coordinatore › Iscrizioni e › Utenti (`FotoIngrandibile`). Area coordinatore in verde acqua (classe `area-coord` su `.app`, chiaro e scuro). Push: subject VAPID = URL dell'app (Apple rifiuta domini non validi), errori nei log della funzione, banner in app con l'app aperta (`BannerNotifica`, messaggio dal service worker), «Manda una prova» nel profilo.
- [x] Sempre in modalità chiara, anche con il telefono in modo scuro (`color-scheme: light only`, niente regole per il modo scuro). Area coordinatore: cambia solo lo sfondo centrale (`.app.area-coord`).
- [x] Verifiche: conferma prima dell'invio («Torna a modificare»), dopo l'invio nessuna modifica (niente policy di update su `risposte`).
- [x] Spazi di gioco per oratorio (`campi.sede` obbligatoria, liste Luino e Creva in Area coordinatore › Liste, nome unico per sede); il gioco ha un orario dentro lo slot (`giochi.ora_inizio/ora_fine`, vuoti = tutto lo slot); campo occupato solo da altre fasce negli orari sovrapposti (`campo_occupato(campo, slot, fascia, inizio, fine, escludi)`, trigger `controlla_gioco` con controllo di sede e orario).
- [x] Turni a caso ed equi: Area coordinatore › Turni › «Assegna a caso» per settimana (`assegna_turni_casuali(dal, al)`: animatori presenti, del proprio oratorio, non in altro turno/gioco da spiegare/laboratorio negli orari della fascia oraria; prima chi ha fatto meno quel servizio, poi meno turni, poi a caso; `turni.automatico`), storico per persona. In Liste: servizi con `sedi` (due = sdoppiato), `posti`, `fasce_orarie`; fasce orarie con orari.
- [x] Giochi rapidi (Info › Giochi rapidi, `/info/animazione/...`, una sola voce nel menù, divisa in gruppi; dentro anche Quiz al volo e Prove tappabuchi, i vecchi indirizzi rimandano lì): gioco dello psicologo (117 criteri in `src/lib/psicologo.ts`), Lupus (ruoli passando il telefono, guida del narratore), L'infiltrato, Mimo/telefono in fronte/disegno, Parole vietate, Venti domande, Capo d'orchestra, Assassino con l'occhiolino, Nomi cose città, Catena di parole, Storia a più voci, Indovina la canzone, Disegna e indovina, Indovinelli e rebus con le emoji, Vero o falso, Ninna nanna dei suoni (38 suoni generati con Web Audio in `src/lib/suoni.ts`, niente file audio, e versi da imitare). Mazzi originali in `src/lib/carte.ts` e `src/lib/mazzi.ts`; componenti comuni `Animazione.tsx` (PassaTelefono, Sbircia, Contatore) e `GaraACarte.tsx` (turni a squadre a tempo). Partite solo sul telefono; i criteri, le carte, le coppie, le cose e i gesti aggiunti dagli animatori vanno in `contenuti_giochi` (tutti leggono e aggiungono, toglie l'autore o il coordinatore, restano dopo la chiusura senza autore), copia sul telefono per l'uso senza rete (`useAggiunte`, `AggiunteGioco`).
- [ ] Fase 4 – Prova (maggio): test con 5–6 animatori e 2–3 volontari secondo la guida alla prova, riattivazione Supabase.
- [ ] Fase 5 – Avvio (entro il 2 giugno 2027) · Fase 6 – Chiusura e cancellazione dati (entro il 30/09/2027).
