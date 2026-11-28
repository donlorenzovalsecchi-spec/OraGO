# Brief tecnico – App Animatori Oratorio Estivo Luino 2027

Versione del 28 novembre 2026

## Contesto e obiettivo

Una web app installabile sul cellulare (PWA), gratuita e non pubblicata sugli store, per circa 150 animatori e 50 volontari dell'Oratorio Estivo 2027 della Pastorale Giovanile di Luino. Sarà attiva da mercoledì 9 giugno a venerdì 9 luglio 2027, dal lunedì al venerdì: 23 giorni in 5 settimane, su due sedi.

L'app serve a:

- confermare le presenze settimanali di ciascuno;
- segnalare gli avvenimenti importanti della giornata;
- consultare la rubrica dei responsabili dei vari ambiti;
- consultare programmi settimanali, laboratori e turni di servizio;
- compilare la verifica settimanale e quella finale.

| Settimana | Date | Giorni | Scadenza presenze (ore 23:59) |
| --- | --- | --- | --- |
| 1 | mer 9 – ven 11 giugno | 3 | mer 2 giugno |
| 2 | lun 14 – ven 18 giugno | 5 | mer 9 giugno |
| 3 | lun 21 – ven 25 giugno | 5 | mer 16 giugno |
| 4 | lun 28 giugno – ven 2 luglio | 5 | mer 23 giugno |
| 5 | lun 5 – ven 9 luglio | 5 | mer 30 giugno |

Gli animatori sono divisi in tre fasce, in base all'età dei ragazzi che seguono:

| Fascia | Sede |
| --- | --- |
| 1ª–2ª elementare | Oratorio San Luigi, Luino (via San Pietro 59) |
| 3ª–4ª–5ª elementare | Oratorio San Luigi, Luino (via San Pietro 59) |
| Medie | Oratorio di Creva |

## Utenti e ruoli

Tre ruoli, circa 200 utenti. Nessuna registrazione libera: il coordinatore carica l'elenco (anche da Excel/CSV) e solo chi è in elenco può entrare.

| Ruolo | Chi | Cosa può fare |
| --- | --- | --- |
| Animatore | Circa 150 adolescenti e giovani, ognuno assegnato a una fascia | Conferma le proprie presenze, invia segnalazioni, consulta rubrica, programmi, laboratori e turni, compila le verifiche, riceve le notifiche |
| Volontario | Circa 50 adulti (cucina, segreteria, laboratori…) | Come l'animatore, più la categoria "Buone azioni" nelle segnalazioni. Nelle verifiche risulta come volontario e si può filtrare |
| Coordinatore | Per ora solo don Lorenzo. Altri coordinatori (es. di fascia) si aggiungono dall'app assegnando il ruolo | Tutto: gestisce utenti e contenuti, aggiunge voci alle liste, invia notifiche push, legge presenze, segnalazioni e verifiche, esporta. Con più coordinatori, le viste si aprono filtrate sulla propria fascia |

**Profilo.** Nome, cognome, codice fiscale, email, telefono, foto, tipo (animatore o volontario), fascia e sede, ruolo. Codice fiscale ed email sono univoci: risolvono i casi di omonimia e garantiscono un solo account per persona.

**Foto.** La carica l'utente o il coordinatore dal cellulare; l'app la ritaglia quadrata e la riduce (circa 400 px). La vedono i coordinatori; in rubrica compaiono le foto dei responsabili.

**Accesso.** Email e codice di 6 cifre digitato nell'app, per tutti. Meglio del link magico: su iPhone il link si apre in Safari e non nell'app installata, quindi l'accesso non resta salvato. Le email partono da Brevo (piano gratuito), collegato a Supabase come SMTP esterno, con nome mittente "Oratorio Estivo 2027" e risposte all'indirizzo Gmail del coordinatore. Quello incluso in Supabase è limitato a [2 email l'ora e solo agli indirizzi del team del progetto](https://supabase.com/docs/guides/auth/auth-smtp).

- Brevo gratuito invia [300 email al giorno](https://help.brevo.com/hc/en-us/articles/208580669): bastano, perché dopo il primo accesso la sessione resta salvata. Il primo accesso di 200 persone va distribuito su due giorni o fatto all'incontro di preparazione.
- Con un mittente Gmail, Brevo [usa al suo posto un proprio indirizzo](https://help.brevo.com/hc/en-us/articles/16045394674066): le email arrivano, ma alcune possono finire nello spam. Al primo accesso chiedere a tutti di controllare lo spam e segnare il mittente come attendibile.
- Con SMTP esterno Supabase parte da [30 email l'ora](https://supabase.com/docs/guides/deployment/going-into-prod): va alzato in Authentication › Rate Limits.
- Ogni persona deve avere un'email propria, anche due fratelli.
- Se in futuro la parrocchia avrà un dominio proprio, autenticarlo in Brevo migliora la consegna.

## Funzionalità

Nove moduli. Gli animatori consultano e compilano; il coordinatore carica i contenuti e legge i dati. Tutte le liste (categorie, ambiti, servizi, fasce orarie, laboratori, domande delle verifiche) partono con voci iniziali: il coordinatore può aggiungerne, rinominarle e disattivarle.

### 1. Presenze settimanali

- L'animatore segna per ogni giorno (lun–ven) le fasce orarie in cui c'è: mattina, pranzo, pomeriggio.
- Scadenza: ore 23:59 del mercoledì della settimana precedente (date nel calendario sopra). Fino ad allora può modificare; dopo, solo un coordinatore.
- Dal lunedì al mercoledì la home ricorda la scadenza a chi non ha ancora confermato.
- Il coordinatore vede una griglia giorno × fascia oraria × persona, con i totali per giorno, fascia e sede; filtra animatori e volontari; esporta in Excel/CSV.

### 2. Segnalazioni della giornata

- Modulo rapido: data (oggi di default), categoria, gravità, fascia e sede (prese dal profilo, modificabili), squadra o gruppo coinvolto, descrizione.
- Categorie iniziali: salute o infortunio, comportamento, rapporto con le famiglie, materiali e struttura, oggetti smarriti, altro.
- **Buone azioni**: categoria visibile e utilizzabile solo da volontari e coordinatori, per annotare gesti positivi da valorizzare.
- Gravità: informazione, attenzione, urgente.
- Le legge solo il coordinatore (e l'autore la propria). Il coordinatore la segna come "gestita" e aggiunge una nota.
- Un badge nell'area coordinatore mostra le segnalazioni nuove. Le urgenze si comunicano comunque a voce o per telefono.

### 3. Rubrica dei responsabili

- Elenco per ambito: foto, nome, ruolo, telefono, con tasti Chiama e WhatsApp.
- Ambiti iniziali: direzione, coordinatori di fascia, segreteria, primo soccorso, laboratori, giochi, mensa e cucina, gite, pulizie.
- Il coordinatore crea nuovi ambiti, ne decide l'ordine e vi assegna i contatti; una persona può stare in più ambiti.
- Contiene solo i responsabili, non i numeri di tutti gli animatori.

### 4. Programmi settimanali

- Una scheda per settimana, giorno per giorno: orari, attività, luogo, note. Può essere comune a tutti o distinta per fascia.
- Il coordinatore la compila in un editor semplice, senza caricare file.
- Il telefono la salva all'apertura: resta consultabile anche offline. In alto la data dell'ultimo aggiornamento.

### 5. Laboratori

- Per ogni laboratorio: nome, giorni e orario, sede e luogo, responsabile, animatori assegnati, materiale.
- L'animatore vede in evidenza i laboratori a cui è assegnato.

### 6. Turni di servizio

- Per ogni giorno e sede: servizio (es. accoglienza, mensa, merenda, pulizie, sorveglianza cortile), fascia oraria, animatori assegnati.
- In home ogni animatore vede "I miei turni di oggi".
- Il coordinatore li inserisce a mano o li importa da Excel/CSV, e può aggiungere nuovi servizi.

### 7. Verifica settimanale

- Si apre il venerdì pomeriggio e si chiude la domenica sera; un promemoria in home la segnala.
- Ogni voce ha una valutazione da 1 a 5 e uno spazio facoltativo per un commento personale.
- Voci iniziali, modificabili dal coordinatore:
  - Come è andata la settimana
  - Rapporto con i ragazzi
  - Rapporto con gli altri animatori
  - Rapporto con i responsabili
  - Collaborazione nella squadra
  - Organizzazione e comunicazioni
- Domande aperte finali: cosa è andato bene, cosa miglioreresti, un momento che ti porti a casa.
- Il coordinatore vede medie, commenti e chi non ha ancora compilato; filtra per fascia, sede, animatori o volontari.

### 8. Verifica finale

- Per ciascuno si apre dal suo ultimo giorno di presenza confermato: chi fa una sola settimana la compila al termine di quella. Resta aperta fino a venerdì 16 luglio.
- Il coordinatore può aprirla in anticipo a una singola persona.
- Più ampia della settimanale, con lo stesso formato (valutazione + commento): esperienza complessiva, crescita personale, rapporto con ragazzi, animatori e responsabili, cosa cambiare per il 2028, disponibilità per il prossimo anno.
- Sintesi per il coordinatore con gli stessi filtri, esportabile.

### 9. Notifiche push

- Il coordinatore scrive titolo e messaggio, con un link facoltativo a una sezione dell'app, e sceglie i destinatari: tutti, animatori, volontari o coordinatori, con un filtro facoltativo per fascia.
- La notifica arriva sul cellulare anche ad app chiusa. Ogni utente le attiva con il pulsante "Attiva notifiche", proposto al primo accesso e sempre disponibile nel profilo.
- Ogni notifica resta anche negli Avvisi dell'app: la vede anche chi non ha attivato le push.
- Il coordinatore vede quante persone hanno attivato le notifiche e a quanti dispositivi è partito ogni invio.
- Su iPhone le push funzionano solo con l'app aggiunta alla schermata Home: la guida all'installazione lo spiega.

## Stack tecnico e pubblicazione

L'app è un sito statico su GitHub Pages che legge e scrive i dati su Supabase. Tutto con piani gratuiti.

![Architettura: app da GitHub Pages, dati e notifiche da Supabase](docs/architettura.png)

Il cellulare scarica l'app da GitHub Pages; poi legge e scrive i dati su Supabase, che manda le notifiche push dei coordinatori e, tramite il servizio email, i codici di accesso.

- **Frontend**: React + Vite, PWA con vite-plugin-pwa (manifest, icone, service worker). Router con HashRouter, adatto a GitHub Pages.
- **Hosting**: GitHub Pages, pubblicato in automatico con GitHub Actions a ogni modifica. Con l'account gratuito il repository è pubblico: il codice si vede, i dati no. Nel codice va solo la chiave pubblica di Supabase; la protezione è data dalle regole RLS del database.
- **Backend**: Supabase, regione EU (Francoforte). Usa Auth (accesso), Postgres (dati), Storage (foto profilo, in un bucket privato). Il piano Free basta: 500 MB di database e 1 GB di file per progetto ([prezzi Supabase](https://supabase.com/pricing)).
- **Pausa per inattività**: sul piano Free [il progetto va in pausa dopo una settimana con poca attività](https://supabase.com/docs/guides/platform/free-project-pausing), senza perdere dati. Si riattiva dalla dashboard. Durante l'oratorio non succede; va riattivato a fine maggio.
- **Email di accesso**: Brevo (piano gratuito) collegato a Supabase come SMTP esterno, nome mittente "Oratorio Estivo 2027", risposte all'indirizzo Gmail del coordinatore; limite alzato in Authentication › Rate Limits.
- **Notifiche push**: standard Web Push con chiavi VAPID, nessun servizio a pagamento. Il service worker riceve le notifiche; le iscrizioni dei dispositivi stanno in Supabase; l'invio parte da una Edge Function chiamata dal coordinatore, inclusa nel piano Free ([500.000 invocazioni al mese](https://supabase.com/docs/guides/functions/pricing)). La chiave privata VAPID sta solo nei secrets di Supabase. Su iPhone servono [iOS 16.4 o successivo e l'app aggiunta alla schermata Home; il permesso si chiede dopo un tocco su un pulsante](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/).
- **Installazione sul cellulare**: link o QR code. Android (Chrome): "Installa app". iPhone (Safari): Condividi › "Aggiungi alla schermata Home". Una pagina "Come installare" nell'app lo spiega con immagini.

## Modello dati

Diciotto tabelle su Supabase, tutte con Row Level Security attiva. "Tutti" = utenti che hanno fatto l'accesso; "Coord." = ruolo coordinatore; "Adulti" = volontari e coordinatori.

| Tabella | Contenuto | Legge | Scrive |
| --- | --- | --- | --- |
| fasce | nome, sede (Luino o Creva) | Tutti | Coord. |
| profili | nome, cognome, codice fiscale (univoco), email (univoca), telefono, foto, tipo (animatore/volontario), fascia, ruolo | Ognuno il proprio; Coord. tutti | Coord.; ognuno la propria foto |
| settimane | numero, date, scadenza presenze, apertura e chiusura verifica | Tutti | Coord. |
| fasce_orarie | nome (mattina, pranzo, pomeriggio), ordine | Tutti | Coord. |
| presenze | profilo, data, fascia oraria | Ognuno le proprie; Coord. tutte | Ognuno le proprie fino alla scadenza; Coord. sempre |
| categorie_segnalazione | nome, solo adulti (sì/no), attiva | Tutti (Buone azioni solo Adulti) | Coord. |
| segnalazioni | autore, data, categoria, gravità, fascia, squadra, testo, stato, nota del coordinatore | L'autore le proprie; Coord. tutte | Tutti inseriscono (Buone azioni solo Adulti); Coord. aggiorna stato e nota |
| ambiti_rubrica | nome, ordine | Tutti | Coord. |
| rubrica | ambito, nome, ruolo, telefono, profilo collegato (per la foto), ordine | Tutti | Coord. |
| programmi | settimana, fascia (o tutte), giorno, orario, attività, luogo, note | Tutti | Coord. |
| laboratori | nome, sede, giorni, orario, luogo, responsabile, materiale | Tutti | Coord. |
| laboratori_animatori | laboratorio, profilo | Tutti | Coord. |
| servizi | nome, attivo | Tutti | Coord. |
| turni | data, sede, servizio, fascia oraria, profilo | Tutti | Coord. |
| questionari | tipo (settimanale/finale), settimana, domande in JSON (testo, voto o aperta), apertura, chiusura | Tutti | Coord. |
| risposte | questionario, profilo, per ogni domanda voto e commento (JSON) | Ognuno le proprie; Coord. tutte | Ognuno le proprie, una per questionario |
| push_iscrizioni | profilo, endpoint e chiavi del dispositivo, data | Ognuno le proprie | Ognuno le proprie; la Edge Function rimuove quelle scadute |
| notifiche | autore, titolo, testo, link, destinatari (tutti, animatori, volontari, coordinatori), fascia facoltativa, data, dispositivi raggiunti | Ognuno quelle destinate a sé; Coord. tutte | Coord., tramite la Edge Function |

Il ruolo sta in profili. Le regole RLS usano due funzioni: `is_coordinatore()` e `is_adulto()` (volontario o coordinatore, per Buone azioni). L'email collega il profilo all'account di accesso. Le foto vanno in un bucket Storage privato, leggibile solo da utenti autenticati. La verifica finale si apre per ciascuno dal suo ultimo giorno in presenze, salvo apertura anticipata dal coordinatore. La Edge Function delle push controlla con `is_coordinatore()` chi invia.

## Privacy e sicurezza

L'app tratta dati di animatori spesso minorenni e segnalazioni che riguardano bambini: va tenuto il minimo indispensabile.

- **Consenso**: inserire l'uso dell'app, la foto e il codice fiscale nel modulo di iscrizione di animatori e volontari, con l'informativa della parrocchia. Le modalità sono da verificare con la parrocchia o la diocesi.
- **Codice fiscale**: serve solo come identificativo univoco. Lo vedono solo i coordinatori, mai gli altri utenti.
- **Foto**: visibili solo ai coordinatori, tranne quelle dei responsabili in rubrica. Nessuna foto dei bambini nell'app.
- **Segnalazioni**: niente cognomi dei bambini, solo nome e iniziale oppure la squadra. Le legge solo il coordinatore.
- **Notifiche push**: nel testo nessun dato personale e nessun nome di bambini, perché compaiono anche a schermo bloccato.
- **Rubrica**: visibile solo dopo l'accesso. Solo numeri dei responsabili, con il loro consenso.
- **Dati in Europa**: progetto Supabase nella regione EU.
- **Conservazione**: a fine esperienza si esportano verifiche e presenze, poi si cancellano segnalazioni, foto e dati personali entro una data fissata (proposta: 30 settembre 2027).
- **Codice pubblico**: nessun dato personale, password o chiave segreta nel repository.

## Interfaccia e grafica

Pensata per il cellulare, usabile con una mano, tutta in italiano.

- **Barra in basso, 5 voci**: Oggi · Presenze · Segnala · Info · Verifica. "Info" raccoglie programmi, laboratori, turni e rubrica.
- **In alto**: logo, titolo e campanella degli Avvisi con il numero dei non letti.
- **Oggi (home)**: data e "giorno n di 23", i miei turni, il programma del giorno, i miei laboratori, l'ultimo avviso, promemoria se la verifica è aperta o le presenze sono da confermare.
- **Area coordinatore** (visibile solo a quel ruolo): griglia presenze, segnalazioni con badge delle nuove, stato delle verifiche, invio notifiche, gestione utenti, contenuti e liste, import da Excel/CSV, export. Un selettore di fascia in alto filtra tutte le viste.
- **Offline**: programmi, turni, laboratori, rubrica e avvisi già ricevuti restano consultabili senza rete; gli invii richiedono la connessione.

### Stile

Pulito e moderno, vicino alle app che un adolescente usa ogni giorno, ma sobrio e professionale.

![Logo Pastorale Giovanile – Decanato di Luino](public/brand/logo-completo-nero.png)

- **Identità**: titolo neutro "Oratorio Estivo 2027" e logo della Pastorale Giovanile – Decanato di Luino (croce, monti e lago in un cerchio). Il logo è monocromatico: nero su sfondo chiaro, bianco nel tema scuro. Per l'icona dell'app si usa solo il simbolo, perché la scritta in piccolo non si legge.
- **Colori**: il logo non ne ha, quindi la palette è proposta a parte (tabella sotto), con il blu del lago come accento.
- **Tipografia**: un sans-serif moderno (es. Plus Jakarta Sans o Inter), titoli decisi, testo di base almeno 16 px.
- **Componenti**: schede con angoli arrotondati, ombre leggere, icone lineari (es. Lucide) coerenti con il tratto sottile del logo, un solo colore d'accento per le azioni principali.
- **Fasce**: un badge colorato per ciascuna delle tre fasce, uguale in tutta l'app.
- **Movimento**: transizioni brevi e discrete, conferme visive dopo ogni invio.
- **Accessibilità**: pulsanti ampi, contrasto conforme WCAG AA, modalità chiara e scura.

| Ruolo | Colore | Uso |
| --- | --- | --- |
| Inchiostro | #111827 | Testi e logo su sfondo chiaro |
| Sfondo | #F8FAFC (scuro #0B1220) | Fondo delle schermate |
| Superficie | #FFFFFF (scuro #111A2E) | Schede |
| Blu lago (accento) | #2563EB | Pulsanti principali, link, voce attiva della barra; testo bianco sopra |
| Giallo sole | #F59E0B | Promemoria e verifica aperta; testo scuro sopra |
| Urgente | #DC2626 | Segnalazioni urgenti ed errori |
| 1ª–2ª elementare | #15803D | Badge di fascia |
| 3ª–5ª elementare | #DB2777 | Badge di fascia |
| Medie | #7C3AED | Badge di fascia |

Tutti i colori con testo bianco sopra superano il contrasto 4,5:1 (AA).

**File del logo** (cartella `public/brand/`):

| File | Uso |
| --- | --- |
| logo-completo-nero.png / logo-completo-bianco.png | Logo con scritta, sfondo trasparente, per tema chiaro e scuro |
| simbolo-nero.png / simbolo-bianco.png | Solo simbolo, quadrato, sfondo trasparente |
| icon-192.png, icon-512.png | Icone PWA (simbolo su bianco) |
| icon-maskable-512.png | Icona PWA "maskable" con margine di sicurezza |
| apple-touch-icon.png | Icona per iPhone (180 px) |
| favicon-48.png | Favicon |
| logo-originale.png | File originale ricevuto |

## Fasi di sviluppo

Proposta in sei fasi, con l'app pronta e provata entro fine maggio 2027.

1. **Base (dicembre–gennaio)**: progetto Supabase e Brevo, accesso con codice, profili (codice fiscale, foto, fascia), import utenti, rubrica con ambiti, schede dei programmi. Pubblicazione su GitHub Pages e installazione come PWA.
2. **Organizzazione (febbraio–marzo)**: presenze per fascia oraria con scadenza, laboratori, turni, import da Excel/CSV.
3. **Ascolto (aprile)**: segnalazioni (con Buone azioni), verifiche settimanale e finale, notifiche push, area coordinatore con filtri ed export.
4. **Prova (maggio)**: test con 5–6 animatori e 2–3 volontari, prova delle notifiche su Android e iPhone, correzioni, riattivazione Supabase, QR code e guida all'installazione.
5. **Avvio**: primo accesso all'incontro di preparazione, entro mercoledì 2 giugno (scadenza presenze della prima settimana); app attiva dal 9 giugno.
6. **Chiusura (luglio–settembre)**: verifica finale fino al 16 luglio, export dei dati, cancellazione dei dati personali.

## Skill per Claude Code

All'inizio Code crea queste skill di progetto in `.claude/skills/<nome>/SKILL.md`. Restano nel repository, così ogni sessione futura, anche a maggio, lavora con le stesse regole.

| Skill | Quando si usa | Cosa contiene |
| --- | --- | --- |
| oratorio-design | Ogni nuova schermata o componente | Colori, font, spaziature, componenti base (scheda, pulsante, badge di fascia, barra in basso), tono dei testi in italiano |
| supabase-db | Ogni modifica a tabelle o permessi | Come scrivere una migrazione SQL, regole RLS per ruolo, funzioni is_coordinatore() e is_adulto(), prova dei permessi con utenti di test |
| nuovo-modulo | Aggiunta o modifica di una funzionalità | Struttura delle cartelle, pagina + accesso ai dati + vista coordinatore, checklist: offline, filtro per fascia, export |
| import-export | Import di utenti e turni da Excel/CSV, export dei dati | Colonne attese, controlli (codice fiscale, email, duplicati), errori indicati riga per riga |
| pwa-offline | Service worker, cache, installazione, notifiche push | Cosa salvare offline, iscrizione e ricezione delle push (anche su iPhone), aggiornamento alla nuova versione, pagina "Come installare" per Android e iPhone |
| deploy | Pubblicazione e manutenzione | GitHub Actions su Pages, deploy della Edge Function per le push, variabili d'ambiente e secrets (chiavi VAPID), configurazione Brevo e Rate Limits, riattivazione di Supabase dopo la pausa |
| controllo-qualita | Prima di ogni pubblicazione | Prova su schermo da 375 px, accessibilità AA, prova con i tre ruoli, nessun dato personale nel codice |

## Regole di lavoro per Claude Code

- Le chiavi segrete (chiave SMTP di Brevo, chiave privata VAPID, chiave service_role di Supabase) non vanno mai nel repository né nei file `.env` committati. Quando servono, indica al coordinatore dove inserirle (dashboard Supabase o impostazioni GitHub).
- Le modifiche al database passano sempre da file di migrazione in `supabase/migrations/`, applicati tramite il connettore Supabase.
- Alla fine di ogni fase: riepilogo di cosa è stato fatto, cosa deve fare il coordinatore a mano, come provarlo.
