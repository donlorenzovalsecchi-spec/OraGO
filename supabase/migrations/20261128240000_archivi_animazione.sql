-- Archivi per gli animatori: giochi, domande per quiz al volo, prove "tappabuchi" (al massimo 5 minuti).
-- Contenuti scritti per OraGO (nessun testo copiato da altri siti). Li legge chi ha fatto l'accesso,
-- li gestisce (aggiunge, modifica, disattiva, importa da CSV) il coordinatore.

create table public.archivio_giochi (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(nome) between 2 and 80),
  tipologia text not null check (length(tipologia) between 2 and 40),
  eta_min smallint not null default 6 check (eta_min between 3 and 99),
  eta_max smallint not null default 14 check (eta_max between 3 and 99),
  giocatori text check (length(giocatori) <= 80),
  durata_min smallint check (durata_min between 1 and 240),
  luogo text not null default 'aperto' check (luogo in ('aperto', 'chiuso', 'entrambi')),
  regole text not null check (length(regole) between 5 and 4000),
  vittoria text check (length(vittoria) <= 1000),
  materiale text check (length(materiale) <= 1000),
  fonte text check (length(fonte) <= 300),
  attivo boolean not null default true,
  created_at timestamptz not null default now(),
  check (eta_max >= eta_min)
);

create table public.domande_quiz (
  id uuid primary key default gen_random_uuid(),
  domanda text not null check (length(domanda) between 5 and 400),
  risposta text not null check (length(risposta) between 1 and 200),
  categoria text not null check (length(categoria) between 2 and 40),
  eta_min smallint not null default 6 check (eta_min between 3 and 99),
  eta_max smallint not null default 14 check (eta_max between 3 and 99),
  attivo boolean not null default true,
  created_at timestamptz not null default now(),
  check (eta_max >= eta_min)
);

create table public.prove_rapide (
  id uuid primary key default gen_random_uuid(),
  titolo text not null check (length(titolo) between 2 and 80),
  tipo text not null check (length(tipo) between 2 and 40),
  per text not null default 'entrambi' check (per in ('singoli', 'gruppetti', 'entrambi')),
  durata_min smallint not null default 3 check (durata_min between 1 and 5),
  eta_min smallint not null default 6 check (eta_min between 3 and 99),
  eta_max smallint not null default 14 check (eta_max between 3 and 99),
  descrizione text not null check (length(descrizione) between 5 and 2000),
  materiale text check (length(materiale) <= 500),
  attivo boolean not null default true,
  created_at timestamptz not null default now(),
  check (eta_max >= eta_min)
);

create index archivio_giochi_eta_idx on public.archivio_giochi (eta_min, eta_max);
create index domande_quiz_eta_idx on public.domande_quiz (eta_min, eta_max);
create index prove_rapide_eta_idx on public.prove_rapide (eta_min, eta_max);

revoke all on public.archivio_giochi, public.domande_quiz, public.prove_rapide from anon;
grant select, insert, update, delete on public.archivio_giochi, public.domande_quiz, public.prove_rapide to authenticated;
alter table public.archivio_giochi enable row level security;
alter table public.domande_quiz enable row level security;
alter table public.prove_rapide enable row level security;

create policy "archivio_giochi: lettura" on public.archivio_giochi for select to authenticated
  using (attivo or (select public.is_coordinatore()));
create policy "archivio_giochi: inserimento" on public.archivio_giochi for insert to authenticated with check ((select public.is_coordinatore()));
create policy "archivio_giochi: modifica" on public.archivio_giochi for update to authenticated using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "archivio_giochi: cancellazione" on public.archivio_giochi for delete to authenticated using ((select public.is_coordinatore()));
create policy "domande_quiz: lettura" on public.domande_quiz for select to authenticated
  using (attivo or (select public.is_coordinatore()));
create policy "domande_quiz: inserimento" on public.domande_quiz for insert to authenticated with check ((select public.is_coordinatore()));
create policy "domande_quiz: modifica" on public.domande_quiz for update to authenticated using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "domande_quiz: cancellazione" on public.domande_quiz for delete to authenticated using ((select public.is_coordinatore()));
create policy "prove_rapide: lettura" on public.prove_rapide for select to authenticated
  using (attivo or (select public.is_coordinatore()));
create policy "prove_rapide: inserimento" on public.prove_rapide for insert to authenticated with check ((select public.is_coordinatore()));
create policy "prove_rapide: modifica" on public.prove_rapide for update to authenticated using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "prove_rapide: cancellazione" on public.prove_rapide for delete to authenticated using ((select public.is_coordinatore()));
