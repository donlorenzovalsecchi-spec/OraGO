-- I giochi proposti dagli animatori e approvati dal coordinatore entrano nell'archivio giochi.
-- L'archivio non viene toccato dalla chiusura di fine estate, quindi restano per gli anni successivi.
-- Nessun nome di persona: la fonte dice solo «Proposto dagli animatori» e l'anno.
create or replace function public.gioco_approvato_in_archivio()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fascia text;
  v_min smallint := 6;
  v_max smallint := 14;
begin
  if new.stato <> 'approvato' or (tg_op = 'UPDATE' and old.stato = 'approvato') then
    return new;
  end if;
  if exists (select 1 from public.archivio_giochi a where lower(trim(a.nome)) = lower(trim(new.nome))) then
    return new;
  end if;

  select f.nome into v_fascia from public.fasce f where f.id = new.fascia_id;
  if v_fascia ilike '1%' then v_min := 6; v_max := 7;
  elsif v_fascia ilike '3%' then v_min := 8; v_max := 10;
  elsif v_fascia ilike 'medie%' then v_min := 11; v_max := 14;
  end if;

  insert into public.archivio_giochi (nome, tipologia, eta_min, eta_max, luogo, regole, vittoria, materiale, fonte)
  values (
    left(trim(new.nome), 80),
    'Proposte degli animatori',
    v_min, v_max,
    'entrambi',
    left(trim(new.regole), 4000),
    left(trim(new.vittoria), 1000),
    left(nullif(trim(coalesce(new.materiale, '')), ''), 1000),
    'Proposto dagli animatori, Oratorio Estivo ' || extract(year from new.created_at)::int
  );
  return new;
end;
$$;

revoke all on function public.gioco_approvato_in_archivio() from public, anon, authenticated;

create trigger giochi_approvati_in_archivio
  after insert or update of stato on public.giochi
  for each row execute function public.gioco_approvato_in_archivio();

-- Giochi già approvati prima di questa modifica
insert into public.archivio_giochi (nome, tipologia, eta_min, eta_max, luogo, regole, vittoria, materiale, fonte)
select distinct on (lower(trim(g.nome)))
  left(trim(g.nome), 80), 'Proposte degli animatori',
  case when f.nome ilike '1%' then 6 when f.nome ilike '3%' then 8 when f.nome ilike 'medie%' then 11 else 6 end,
  case when f.nome ilike '1%' then 7 when f.nome ilike '3%' then 10 else 14 end,
  'entrambi', left(trim(g.regole), 4000), left(trim(g.vittoria), 1000),
  left(nullif(trim(coalesce(g.materiale, '')), ''), 1000),
  'Proposto dagli animatori, Oratorio Estivo ' || extract(year from g.created_at)::int
from public.giochi g
join public.fasce f on f.id = g.fascia_id
where g.stato = 'approvato'
  and not exists (select 1 from public.archivio_giochi a where lower(trim(a.nome)) = lower(trim(g.nome)))
order by lower(trim(g.nome)), g.created_at;
