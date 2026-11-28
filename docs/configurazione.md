# Configurazione manuale (da fare una volta)

Queste impostazioni non si possono fare dal codice. Servono prima del primo accesso.

## 1. GitHub Pages
1. Repository › **Settings › Pages** › Build and deployment › Source: **GitHub Actions**.
2. Dopo il primo deploy (tab **Actions**), l'app è su `https://donlorenzovalsecchi-spec.github.io/<nome-repository>/`.

## 2. Supabase › Authentication
Dashboard del progetto **OraGO** › Authentication.

1. **URL Configuration** › Site URL: l'indirizzo GitHub Pages qui sopra.
2. **Sign In / Providers › Email**: Email OTP Length = **6**, Email OTP Expiration = **3600** secondi. Lasciare attivo "Confirm email".
3. **Emails › Templates**: nei modelli **Magic Link** e **Confirm signup** mettere il codice al posto del link. Esempio:
   - Oggetto: `Il tuo codice per l'Oratorio Estivo 2027`
   - Testo:
     ```html
     <h2>Oratorio Estivo 2027</h2>
     <p>Ciao! Il tuo codice di accesso è:</p>
     <p style="font-size:32px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
     <p>Scrivilo nell'app. Vale per un'ora. Se non hai chiesto tu il codice, ignora questa email.</p>
     ```
4. **Emails › SMTP Settings** (dopo aver creato l'account Brevo gratuito):
   - Host `smtp-relay.brevo.com`, porta `587`
   - Username e password: login e **chiave SMTP** di Brevo (Brevo › SMTP & API). La chiave va solo qui, mai nel codice o in chat.
   - Sender name: `Oratorio Estivo 2027`; sender email: l'indirizzo verificato su Brevo.
   - Su Brevo impostare come indirizzo di risposta la Gmail del coordinatore.
5. **Rate Limits**: "Rate limit for sending emails" da 30 a **150** all'ora (prima del primo accesso di tutti).

Finché Brevo non è collegato, Supabase invia al massimo 2 email l'ora e solo agli indirizzi del team del progetto: basta per le prove del coordinatore.

## 3. Primo coordinatore
Il primo coordinatore va inserito una volta nel database (gli altri si aggiungono dall'app, in Utenti › Ruolo). Supabase › SQL Editor:

```sql
insert into public.profili (nome, cognome, email, tipo, ruolo)
values ('Nome', 'Cognome', 'email@esempio.it', 'volontario', 'coordinatore');
```

Poi nell'app: email › codice › si entra con l'area coordinatore (icona scudo in alto).

## 4. Fine maggio 2027
Il piano Free mette in pausa il progetto dopo 7 giorni senza attività: riattivarlo dalla dashboard Supabase prima delle prove e dell'avvio.
