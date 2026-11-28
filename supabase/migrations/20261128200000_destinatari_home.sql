-- Contenuti fissati in home con destinatari scelti: per ruolo (animatori, volontari, coordinatori),
-- per fascia e per squadra. Il filtro è nel database (RLS): chi non è tra i destinatari non li riceve.

alter table public.contenuti_home
  add column ruoli text[] not null default '{}'
    check (ruoli <@ array['animatori', 'volontari', 'coordinatori']::text[]), -- vuoto = tutti
  add column squadra_id smallint references public.squadre (id) on delete cascade;
create index contenuti_home_squadra_idx on public.contenuti_home (squadra_id);

create or replace function public.contenuto_per(p_ruoli text[], p_fascia smallint, p_squadra smallint)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profili p
    where p.user_id = (select auth.uid()) and p.attivo
      and (cardinality(p_ruoli) = 0
        or ('coordinatori' = any(p_ruoli) and p.ruolo = 'coordinatore')
        or ('volontari' = any(p_ruoli) and p.tipo = 'volontario')
        or ('animatori' = any(p_ruoli) and p.tipo = 'animatore'))
      and (p_fascia is null or p.fascia_id = p_fascia)
      and (p_squadra is null or exists (
        select 1 from public.squadre_animatori sa where sa.profilo_id = p.id and sa.squadra_id = p_squadra)))
$$;
revoke execute on function public.contenuto_per(text[], smallint, smallint) from public, anon;
grant execute on function public.contenuto_per(text[], smallint, smallint) to authenticated;

drop policy "contenuti_home: lettura" on public.contenuti_home;
create policy "contenuti_home: lettura" on public.contenuti_home for select to authenticated
  using ((select public.is_coordinatore()) or public.contenuto_per(ruoli, fascia_id, squadra_id));
