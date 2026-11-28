-- Note riservate dei coordinatori su ciascun animatore, per la verifica personale a fine esperienza.
-- Le leggono e scrivono solo i coordinatori: l'animatore non le vede mai.

create table public.note_animatori (
  id uuid primary key default gen_random_uuid(),
  profilo_id uuid not null references public.profili (id) on delete cascade,
  autore_id uuid default public.mio_profilo_id() references public.profili (id) on delete set null,
  testo text not null check (length(trim(testo)) between 1 and 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index note_animatori_profilo_idx on public.note_animatori (profilo_id);
create index note_animatori_autore_idx on public.note_animatori (autore_id);
create trigger note_animatori_updated before update on public.note_animatori
  for each row execute function public.tocca_updated_at();

revoke all on public.note_animatori from anon;
grant select, insert, update, delete on public.note_animatori to authenticated;
alter table public.note_animatori enable row level security;

create policy "note_animatori: lettura coord" on public.note_animatori for select to authenticated
  using ((select public.is_coordinatore()));
create policy "note_animatori: inserimento coord" on public.note_animatori for insert to authenticated
  with check ((select public.is_coordinatore()));
create policy "note_animatori: modifica coord" on public.note_animatori for update to authenticated
  using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "note_animatori: cancellazione coord" on public.note_animatori for delete to authenticated
  using ((select public.is_coordinatore()));
