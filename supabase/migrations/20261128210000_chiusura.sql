-- Fase 6 – Chiusura dell'Oratorio Estivo.
-- 1) chiusura_azzera_attivita('AZZERA'): dopo l'ultima settimana, toglie le attività dell'estate
--    (presenze, disponibilità, turni, laboratori, programmi, giochi, classifica, squadre, avvisi, note in home)
--    e lascia utenti, iscrizioni, note dei coordinatori, segnalazioni e verifiche.
-- 2) chiusura_cancella_dati('CANCELLA'): dopo la verifica finale e dopo aver cancellato le foto
--    (Storage API dall'app), cancella tutti i dati personali (proposta: entro il 30/09/2027).
--    Resta solo il profilo del coordinatore che la esegue, senza codice fiscale, telefono e foto.

create or replace function public.chiusura_azzera_attivita(conferma text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare n_presenze int; n_turni int; n_giochi int; n_punteggi int;
begin
  if not public.is_coordinatore() then raise exception 'Solo il coordinatore può azzerare'; end if;
  if conferma is distinct from 'AZZERA' then raise exception 'Per confermare scrivi AZZERA'; end if;
  if (now() at time zone 'Europe/Rome')::date <= (select max(fine) from public.settimane) then
    raise exception 'L''Oratorio Estivo non è ancora finito: si può azzerare dopo l''ultima settimana';
  end if;

  delete from public.presenze;              get diagnostics n_presenze = row_count;
  delete from public.presenze_conferme;
  delete from public.disponibilita;
  delete from public.turni;                 get diagnostics n_turni = row_count;
  delete from public.laboratori_animatori;
  delete from public.laboratori;
  delete from public.programmi;
  delete from public.punteggi_storico;
  delete from public.punteggi;              get diagnostics n_punteggi = row_count;
  delete from public.giochi;                get diagnostics n_giochi = row_count;
  delete from public.slot_giochi;
  delete from public.segnapunti;
  delete from public.squadre_animatori;
  delete from public.squadre;
  delete from public.notifiche;
  delete from public.contenuti_home;

  return jsonb_build_object('presenze', n_presenze, 'turni', n_turni, 'giochi', n_giochi, 'punteggi', n_punteggi);
end $$;
revoke execute on function public.chiusura_azzera_attivita(text) from public, anon;
grant execute on function public.chiusura_azzera_attivita(text) to authenticated;

create or replace function public.chiusura_cancella_dati(conferma text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  io uuid := public.mio_profilo_id();
  n_segnalazioni int; n_risposte int; n_presenze int; n_turni int; n_utenti int;
begin
  if not public.is_coordinatore() then raise exception 'Solo il coordinatore può cancellare i dati'; end if;
  if conferma is distinct from 'CANCELLA' then raise exception 'Per confermare scrivi CANCELLA'; end if;
  if now() <= (select max(chiusura) from public.questionari) then
    raise exception 'La verifica finale è ancora aperta: la cancellazione si può fare solo dopo la sua chiusura';
  end if;
  if exists (select 1 from storage.objects where bucket_id = 'foto') then
    raise exception 'Prima cancella le foto (passo 3)';
  end if;

  delete from public.segnalazioni;              get diagnostics n_segnalazioni = row_count;
  delete from public.risposte;                  get diagnostics n_risposte = row_count;
  delete from public.verifica_finale_anticipi;
  delete from public.presenze;                  get diagnostics n_presenze = row_count;
  delete from public.presenze_conferme;
  delete from public.disponibilita;
  delete from public.turni;                     get diagnostics n_turni = row_count;
  delete from public.laboratori_animatori;
  delete from public.punteggi_storico;
  delete from public.punteggi;
  delete from public.giochi;
  delete from public.segnapunti;
  delete from public.squadre_animatori;
  delete from public.anagrafiche;
  delete from public.note_animatori;
  delete from public.notifiche;
  delete from public.push_iscrizioni;
  delete from public.contenuti_home;
  update public.rubrica set telefono = null, profilo_id = null;

  -- Account di accesso e profili di tutti tranne chi esegue
  delete from auth.users
   where id in (select user_id from public.profili where id <> io and user_id is not null);
  delete from public.profili where id <> io;
  get diagnostics n_utenti = row_count;
  update public.profili set codice_fiscale = null, telefono = null, foto_path = null where id = io;

  return jsonb_build_object(
    'segnalazioni', n_segnalazioni, 'risposte', n_risposte, 'presenze', n_presenze,
    'turni', n_turni, 'utenti', n_utenti);
end $$;
revoke execute on function public.chiusura_cancella_dati(text) from public, anon;
grant execute on function public.chiusura_cancella_dati(text) to authenticated;
