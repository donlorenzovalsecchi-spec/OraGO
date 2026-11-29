-- Giochi di gruppo: criteri, carte, parole e gesti aggiunti dagli animatori, condivisi con tutti.
-- Il contenuto di base resta nell'app (funziona senza rete); qui solo le aggiunte.
-- Tutti gli utenti collegati leggono e aggiungono; cancella chi l'ha scritto o il coordinatore.
-- Alla chiusura i profili vengono cancellati: autore_id diventa vuoto e il contenuto resta, senza nomi.

create table public.contenuti_giochi (
  id uuid primary key default gen_random_uuid(),
  gioco text not null check (gioco in ('psicologo', 'mimo', 'vietate', 'infiltrato', 'venti', 'orchestra')),
  -- psicologo: tipo di criterio · mimo e venti: categoria · gli altri: vuoto
  categoria text check (length(categoria) between 1 and 40),
  testo text not null check (length(btrim(testo)) between 2 and 200),
  -- psicologo: livello 1–3 · vietate: le cinque parole vietate · infiltrato: la parola simile
  livello smallint check (livello between 1 and 3),
  vietate text[] check (vietate is null or (cardinality(vietate) between 1 and 8)),
  simile text check (length(btrim(simile)) between 1 and 60),
  autore_id uuid default public.mio_profilo_id() references public.profili (id) on delete set null,
  created_at timestamptz not null default now(),
  check (gioco <> 'vietate' or vietate is not null),
  check (gioco <> 'infiltrato' or simile is not null)
);
create unique index contenuti_giochi_unico on public.contenuti_giochi (gioco, lower(btrim(testo)), coalesce(lower(btrim(simile)), ''));
create index contenuti_giochi_autore_idx on public.contenuti_giochi (autore_id);

revoke all on public.contenuti_giochi from anon;
grant select, insert, delete on public.contenuti_giochi to authenticated;
alter table public.contenuti_giochi enable row level security;

create policy "contenuti_giochi: lettura" on public.contenuti_giochi for select to authenticated
  using ((select public.mio_profilo_id()) is not null);
create policy "contenuti_giochi: inserimento" on public.contenuti_giochi for insert to authenticated
  with check (autore_id = (select public.mio_profilo_id()));
create policy "contenuti_giochi: cancellazione" on public.contenuti_giochi for delete to authenticated
  using (autore_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
