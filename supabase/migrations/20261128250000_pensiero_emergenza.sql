-- Pensiero del giorno (scritto dai coordinatori, mostrato in home) e impostazioni generali
-- (per ora: chi chiamare in caso di urgenza, mostrato in alto nella home).
-- Il numero di telefono sta solo nel database, mai nel repository.

create table public.pensieri_giorno (
  giorno date primary key,
  titolo text check (titolo is null or length(titolo) <= 120),
  testo text not null check (length(testo) between 3 and 2000),
  autore_id uuid default public.mio_profilo_id() references public.profili (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.impostazioni (
  chiave text primary key check (chiave in ('emergenza_nome', 'emergenza_telefono')),
  valore text not null check (length(valore) <= 80),
  updated_at timestamptz not null default now()
);

alter table public.pensieri_giorno enable row level security;
alter table public.impostazioni enable row level security;
grant select, insert, update, delete on public.pensieri_giorno, public.impostazioni to authenticated;

create policy "pensieri_giorno: lettura" on public.pensieri_giorno for select to authenticated
  using ((select public.mio_profilo_id()) is not null);
create policy "pensieri_giorno: inserimento" on public.pensieri_giorno for insert to authenticated with check ((select public.is_coordinatore()));
create policy "pensieri_giorno: modifica" on public.pensieri_giorno for update to authenticated using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "pensieri_giorno: cancellazione" on public.pensieri_giorno for delete to authenticated using ((select public.is_coordinatore()));

create policy "impostazioni: lettura" on public.impostazioni for select to authenticated
  using ((select public.mio_profilo_id()) is not null);
create policy "impostazioni: inserimento" on public.impostazioni for insert to authenticated with check ((select public.is_coordinatore()));
create policy "impostazioni: modifica" on public.impostazioni for update to authenticated using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "impostazioni: cancellazione" on public.impostazioni for delete to authenticated using ((select public.is_coordinatore()));

create trigger pensieri_giorno_updated before update on public.pensieri_giorno for each row execute function public.tocca_updated_at();
create trigger impostazioni_updated before update on public.impostazioni for each row execute function public.tocca_updated_at();
create index pensieri_giorno_autore_idx on public.pensieri_giorno (autore_id);
