---
name: supabase-db
description: Come modificare tabelle, permessi RLS e funzioni del database Supabase dell'app (progetto OraGO). Usala per ogni migrazione o modifica dei permessi.
---

# Database Supabase (progetto OraGO, ref `owqmvpozmmrbyuyzpcfj`, regione eu-central-1)

## Regole
1. Ogni modifica passa da un file in `supabase/migrations/AAAAMMGGHHMMSS_nome.sql`, poi applicato con il connettore Supabase (`apply_migration`, stesso contenuto e nome in snake_case). Mai modifiche "a mano" non registrate.
2. Ogni tabella nuova: `enable row level security`, `revoke all … from anon`, `grant … to authenticated`, policy esplicite per select/insert/update/delete.
3. Nelle policy usa `(select auth.uid())` e `(select public.is_coordinatore())` (tra parentesi con select: più veloce).
4. Funzioni: `security definer set search_path = ''`, nomi qualificati (`public.tabella`), `revoke execute … from public, anon`.
5. Indice su ogni chiave esterna.
6. Dopo ogni migrazione: `get_advisors` (security e performance). Gli avvisi su `is_coordinatore`, `is_adulto`, `mio_profilo_id`, `aggiorna_mia_foto`, `rubrica_elenco`, `nomi_profili`, `presenze_aperte`, `settimana_aperta` eseguibili da authenticated sono voluti.
7. Nessun dato personale nelle migrazioni (il repository è pubblico). I dati reali si inseriscono dall'app.

## Funzioni di ruolo
- `is_coordinatore()`: profilo attivo con `ruolo = 'coordinatore'`
- `is_adulto()`: volontario o coordinatore (categoria "Buone azioni")
- `mio_profilo_id()`: id del profilo dell'utente collegato

## Accesso
- `profili.email` collega il profilo all'account. Il trigger `on_auth_user_created` su `auth.users` collega `user_id` e **rifiuta** le email non in elenco (così il codice non parte).
- I profili si creano solo dal coordinatore (app → Utenti o Importa).

## Schema per ruolo (dal BRIEF)
"Tutti" = autenticati; "Coord." = coordinatore. Vedi la tabella completa in `docs/BRIEF.md` › Modello dati. Fase 1: fasce, profili, settimane, fasce_orarie, ambiti_rubrica, rubrica, programmi, bucket `foto`.
Fase 2: presenze (+ presenze_conferme, scadenza con `presenze_aperte(giorno)` / `settimana_aperta(n)`), laboratori, laboratori_animatori, servizi, turni. I nomi delle persone assegnate si leggono con `nomi_profili(ids)` (solo nome e cognome).

## Provare i permessi
Con `execute_sql`, in una transazione annullata:
```sql
begin;
select set_config('request.jwt.claims', '{"sub":"<uuid user>","role":"authenticated"}', true);
set local role authenticated;
-- query da provare
rollback;
```
Prova sempre: anon (deve fallire), utente base, volontario, coordinatore.

## Linee guida ufficiali
Se disponibili, installa anche le skill ufficiali con `npx skills add supabase/agent-skills`.
