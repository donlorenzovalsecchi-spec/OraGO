-- Campi da gioco per oratorio e regole di occupazione (richiesta del coordinatore, 29/11/2026):
-- - due liste di spazi, Luino e Creva (campi.sede), personalizzabili; lo stesso nome può esistere in entrambe;
-- - un gioco può usare solo un orario dentro il suo slot (giochi.ora_inizio/ora_fine; vuoti = tutto lo slot);
-- - la stessa fascia può mettere più giochi sullo stesso campo; per le altre fasce il campo è occupato
--   solo negli orari che si sovrappongono davvero;
-- - il campo deve essere dell'oratorio della fascia del gioco.

alter table public.campi drop constraint if exists campi_nome_key;
-- I campi già inseriti senza oratorio vanno a Luino (si possono spostare dalle Liste)
update public.campi set sede = 'Luino' where sede is null;
alter table public.campi alter column sede set not null;
alter table public.campi add constraint campi_nome_sede_key unique (nome, sede);

alter table public.giochi add column ora_inizio time, add column ora_fine time;
alter table public.giochi add constraint giochi_orario_check
  check ((ora_inizio is null and ora_fine is null) or (ora_inizio is not null and ora_fine is not null and ora_fine > ora_inizio));

drop trigger if exists giochi_controllo on public.giochi;
drop function if exists public.controlla_gioco();
drop function if exists public.campo_occupato(smallint, uuid, uuid);

-- Vero se il campo è occupato da un gioco (non rifiutato) di un'ALTRA fascia in un orario che si sovrappone
create or replace function public.campo_occupato(p_campo smallint, p_slot uuid, p_fascia smallint,
  p_inizio time default null, p_fine time default null, p_escludi uuid default null)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.giochi g
    join public.slot_giochi s on s.id = g.slot_id
    join public.slot_giochi mio on mio.id = p_slot
    where g.campo_id = p_campo and g.stato <> 'rifiutato'
      and g.id is distinct from p_escludi
      and g.fascia_id <> p_fascia
      and s.giorno = mio.giorno
      and coalesce(g.ora_inizio, s.ora_inizio) < coalesce(p_fine, mio.ora_fine)
      and coalesce(p_inizio, mio.ora_inizio) < coalesce(g.ora_fine, s.ora_fine))
$$;
revoke execute on function public.campo_occupato(smallint, uuid, smallint, time, time, uuid) from public, anon;
grant execute on function public.campo_occupato(smallint, uuid, smallint, time, time, uuid) to authenticated;

create or replace function public.controlla_gioco()
returns trigger language plpgsql set search_path = ''
as $$
declare
  sl public.slot_giochi;
begin
  select * into sl from public.slot_giochi where id = new.slot_id;
  if new.ora_inizio is not null and (new.ora_inizio < sl.ora_inizio or new.ora_fine > sl.ora_fine) then
    raise exception 'L''orario del gioco deve stare dentro lo spazio previsto (% – %)', to_char(sl.ora_inizio, 'HH24:MI'), to_char(sl.ora_fine, 'HH24:MI');
  end if;
  if new.campo_id is not null and new.stato <> 'rifiutato' then
    if (select c.sede from public.campi c where c.id = new.campo_id)
       is distinct from (select f.sede from public.fasce f where f.id = new.fascia_id) then
      raise exception 'Il campo scelto non è dell''oratorio di questa fascia';
    end if;
    if public.campo_occupato(new.campo_id, new.slot_id, new.fascia_id, new.ora_inizio, new.ora_fine, new.id) then
      raise exception 'Il campo scelto è già occupato da un''altra fascia in quell''orario: scegline un altro o cambia orario';
    end if;
  end if;
  return new;
end $$;
create trigger giochi_controllo before insert or update on public.giochi
  for each row execute function public.controlla_gioco();
