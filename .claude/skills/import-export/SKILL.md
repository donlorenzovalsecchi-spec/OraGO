---
name: import-export
description: Import di utenti e turni da Excel/CSV ed export dei dati (presenze, verifiche, segnalazioni) per il coordinatore.
---

# Import ed export

## Import (es. `src/lib/importUtenti.ts`)
- Formati: `.xlsx` (libreria `read-excel-file`, funzione `readSheet`) e `.csv` (`papaparse`, separatore automatico: Excel italiano usa `;`).
- Prima riga = intestazioni; vengono normalizzate (minuscole, senza accenti): `codice fiscale`/`cf` → `codice_fiscale`, `mail` → `email`, `cellulare` → `telefono`.
- Colonne utenti: `nome, cognome, email, codice_fiscale, telefono, tipo, fascia`.
- Controlli riga per riga, con numero di riga del file (intestazione = riga 1): campi obbligatori, email valida, CF 16 caratteri, duplicati nel file, CF già usato da un'altra persona, fascia riconosciuta ("1-2", "3-5", "medie" o nome esatto).
- Mostra un'anteprima: righe pronte, righe con errori (non importate), "nuovo" o "aggiorna".
- Le persone già presenti (stessa email) si aggiornano solo con i campi compilati: una cella vuota non cancella un dato.
- Offri sempre un modello CSV scaricabile.

## Turni (fase 2)
Colonne previste: `data, sede, servizio, fascia_oraria, email` (l'animatore si riconosce dall'email). Stessi controlli e anteprima.

## Export
- CSV con BOM UTF-8 (`'﻿'`) e separatore `;` così Excel in italiano lo apre bene.
- Date in formato GG/MM/AAAA, nomi delle colonne in italiano.
- Applica i filtri attivi (fascia, sede, animatori/volontari).
- Il CF va esportato solo dove serve davvero.
