-- Fase 6 – Chiusura: cancellazione dei dati personali a fine esperienza (proposta: entro il 30/09/2027).
-- Prima si esportano presenze e verifiche dall'app, poi si cancellano le foto (Storage API dall'app),
-- infine questa funzione cancella segnalazioni, risposte, presenze, turni, avvisi e tutti gli utenti
-- tranne il coordinatore che la esegue (a cui toglie codice fiscale, telefono e foto).
-- Restano solo le impostazioni (fasce, settimane, liste, programmi, laboratori, domande delle verifiche).

create or replace function public.chiusura_cancella_dati(conferma text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  io uuid := public.mio_profilo_id();
  n_segnalazioni int; n_risposte int; n_presenze int; n_turni int; n_utenti int;
begin
  if not public.is_coordinatore() then
    raise exception 'Solo il coordinatore può cancellare i dati';
  end if;
  if conferma is distinct from 'CANCELLA' then
    raise exception 'Per confermare scrivi CANCELLA';
  end if;
  if now() <= (select max(chiusura) from public.questionari) then
    raise exception 'La verifica finale è ancora aperta: la cancellazione si può fare solo dopo la sua chiusura';
  end if;
  if exists (select 1 from storage.objects where bucket_id = 'foto') then
    raise exception 'Prima cancella le foto (passo 2)';
  end if;

  delete from public.segnalazioni;              get diagnostics n_segnalazioni = row_count;
  delete from public.risposte;                  get diagnostics n_risposte = row_count;
  delete from public.verifica_finale_anticipi;
  delete from public.presenze;                  get diagnostics n_presenze = row_count;
  delete from public.presenze_conferme;
  delete from public.turni;                     get diagnostics n_turni = row_count;
  delete from public.laboratori_animatori;
  delete from public.notifiche;
  delete from public.push_iscrizioni;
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
