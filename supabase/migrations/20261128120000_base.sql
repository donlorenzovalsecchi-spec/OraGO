-- Fase 1 – Base: fasce, profili, settimane, fasce orarie, rubrica, programmi, foto.
-- Tutte le tabelle hanno RLS attiva. Ruoli: is_coordinatore(), is_adulto().

-- ============ Tabelle ============

create table public.fasce (
  id smallint generated always as identity primary key,
  nome text not null unique,
  sede text not null check (sede in ('Luino', 'Creva')),
  colore text not null,
  ordine smallint not null default 0,
  attiva boolean not null default true
);

create table public.profili (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  nome text not null,
  cognome text not null,
  codice_fiscale text unique check (codice_fiscale is null or codice_fiscale ~ '^[A-Z0-9]{16}$'),
  email text not null unique check (email = lower(email) and email like '%@%'),
  telefono text,
  foto_path text,
  tipo text not null default 'animatore' check (tipo in ('animatore', 'volontario')),
  fascia_id smallint references public.fasce (id) on delete set null,
  ruolo text not null default 'utente' check (ruolo in ('utente', 'coordinatore')),
  attivo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profili_fascia_idx on public.profili (fascia_id);

create table public.settimane (
  numero smallint primary key,
  inizio date not null,
  fine date not null,
  scadenza_presenze timestamptz not null,
  verifica_apertura timestamptz not null,
  verifica_chiusura timestamptz not null,
  check (fine >= inizio)
);

create table public.fasce_orarie (
  id smallint generated always as identity primary key,
  nome text not null unique,
  ordine smallint not null default 0,
  attiva boolean not null default true
);

create table public.ambiti_rubrica (
  id smallint generated always as identity primary key,
  nome text not null unique,
  ordine smallint not null default 0,
  attivo boolean not null default true
);

create table public.rubrica (
  id uuid primary key default gen_random_uuid(),
  ambito_id smallint not null references public.ambiti_rubrica (id) on delete cascade,
  nome text not null,
  ruolo text,
  telefono text,
  profilo_id uuid references public.profili (id) on delete set null,
  ordine smallint not null default 0
);
create index rubrica_ambito_idx on public.rubrica (ambito_id);
create index rubrica_profilo_idx on public.rubrica (profilo_id);

create table public.programmi (
  id uuid primary key default gen_random_uuid(),
  settimana smallint not null references public.settimane (numero) on delete cascade,
  fascia_id smallint references public.fasce (id) on delete cascade, -- null = tutte le fasce
  giorno date not null,
  ora_inizio time,
  ora_fine time,
  attivita text not null,
  luogo text,
  note text,
  updated_at timestamptz not null default now()
);
create index programmi_settimana_idx on public.programmi (settimana, giorno);
create index programmi_fascia_idx on public.programmi (fascia_id);

-- ============ Funzioni di ruolo ============

create or replace function public.mio_profilo_id()
returns uuid language sql stable security definer set search_path = ''
as $$ select id from public.profili where user_id = (select auth.uid()) and attivo $$;

create or replace function public.is_coordinatore()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.profili
  where user_id = (select auth.uid()) and attivo and ruolo = 'coordinatore') $$;

create or replace function public.is_adulto()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.profili
  where user_id = (select auth.uid()) and attivo
    and (tipo = 'volontario' or ruolo = 'coordinatore')) $$;

revoke execute on function public.mio_profilo_id(), public.is_coordinatore(), public.is_adulto() from public, anon;
grant execute on function public.mio_profilo_id(), public.is_coordinatore(), public.is_adulto() to authenticated;

-- updated_at automatico
create or replace function public.tocca_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end $$;

create trigger profili_updated before update on public.profili
  for each row execute function public.tocca_updated_at();
create trigger programmi_updated before update on public.programmi
  for each row execute function public.tocca_updated_at();

-- Email e codice fiscale sempre normalizzati
create or replace function public.normalizza_profilo()
returns trigger language plpgsql set search_path = ''
as $$ begin
  new.email = lower(trim(new.email));
  new.codice_fiscale = nullif(upper(trim(new.codice_fiscale)), '');
  return new;
end $$;
create trigger profili_normalizza before insert or update on public.profili
  for each row execute function public.normalizza_profilo();

-- ============ Accesso solo per chi è in elenco ============
-- Alla creazione dell'account (primo codice via email) collega il profilo.
-- Se l'email non è in profili, la creazione fallisce e il codice non parte.

create or replace function public.collega_profilo()
returns trigger language plpgsql security definer set search_path = ''
as $$ begin
  update public.profili set user_id = new.id
   where email = lower(new.email) and attivo;
  if not found then
    raise exception 'Email non presente nell''elenco dell''Oratorio Estivo';
  end if;
  return new;
end $$;
revoke execute on function public.collega_profilo() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.collega_profilo();

-- La foto: ognuno può cambiare solo la propria (le altre colonne restano del coordinatore)
create or replace function public.aggiorna_mia_foto(path text)
returns void language plpgsql security definer set search_path = ''
as $$ begin
  if path is not null and path <> (public.mio_profilo_id())::text || '.jpg' then
    raise exception 'Percorso foto non valido';
  end if;
  update public.profili set foto_path = path where id = public.mio_profilo_id();
end $$;
revoke execute on function public.aggiorna_mia_foto(text) from public, anon;
grant execute on function public.aggiorna_mia_foto(text) to authenticated;

-- ============ Permessi e RLS ============

revoke all on public.fasce, public.profili, public.settimane, public.fasce_orarie,
  public.ambiti_rubrica, public.rubrica, public.programmi from anon;
grant select, insert, update, delete on public.fasce, public.profili, public.settimane,
  public.fasce_orarie, public.ambiti_rubrica, public.rubrica, public.programmi to authenticated;

alter table public.fasce enable row level security;
alter table public.profili enable row level security;
alter table public.settimane enable row level security;
alter table public.fasce_orarie enable row level security;
alter table public.ambiti_rubrica enable row level security;
alter table public.rubrica enable row level security;
alter table public.programmi enable row level security;

-- Liste leggibili da tutti gli utenti entrati, scritte solo dal coordinatore
do $$
declare t text;
begin
  foreach t in array array['fasce', 'settimane', 'fasce_orarie', 'ambiti_rubrica', 'rubrica', 'programmi'] loop
    execute format('create policy "%1$s: lettura" on public.%1$I for select to authenticated using (true)', t);
    execute format('create policy "%1$s: inserimento coord" on public.%1$I for insert to authenticated with check ((select public.is_coordinatore()))', t);
    execute format('create policy "%1$s: modifica coord" on public.%1$I for update to authenticated using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()))', t);
    execute format('create policy "%1$s: cancellazione coord" on public.%1$I for delete to authenticated using ((select public.is_coordinatore()))', t);
  end loop;
end $$;

-- Profili: ognuno il proprio, il coordinatore tutti
create policy "profili: lettura" on public.profili for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_coordinatore()));
create policy "profili: inserimento coord" on public.profili for insert to authenticated
  with check ((select public.is_coordinatore()));
create policy "profili: modifica coord" on public.profili for update to authenticated
  using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "profili: cancellazione coord" on public.profili for delete to authenticated
  using ((select public.is_coordinatore()));

-- Rubrica con foto dei responsabili, senza esporre gli altri dati del profilo
create or replace function public.rubrica_elenco()
returns table (id uuid, ambito_id smallint, nome text, ruolo text, telefono text, ordine smallint, foto_path text)
language sql stable security definer set search_path = ''
as $$
  select r.id, r.ambito_id, r.nome, r.ruolo, r.telefono, r.ordine, p.foto_path
  from public.rubrica r left join public.profili p on p.id = r.profilo_id
  where (select auth.uid()) is not null
  order by r.ordine, r.nome
$$;
revoke execute on function public.rubrica_elenco() from public, anon;
grant execute on function public.rubrica_elenco() to authenticated;

-- ============ Storage: foto profilo (bucket privato) ============

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto', 'foto', false, 512000, array['image/jpeg'])
on conflict (id) do nothing;

create policy "foto: lettura" on storage.objects for select to authenticated
  using (bucket_id = 'foto' and (
    (select public.is_coordinatore())
    or name = (select public.mio_profilo_id())::text || '.jpg'
    or exists (select 1 from public.rubrica r where r.profilo_id::text || '.jpg' = name)
  ));
create policy "foto: caricamento" on storage.objects for insert to authenticated
  with check (bucket_id = 'foto' and (
    (select public.is_coordinatore()) or name = (select public.mio_profilo_id())::text || '.jpg'));
create policy "foto: sostituzione" on storage.objects for update to authenticated
  using (bucket_id = 'foto' and (
    (select public.is_coordinatore()) or name = (select public.mio_profilo_id())::text || '.jpg'));
create policy "foto: cancellazione" on storage.objects for delete to authenticated
  using (bucket_id = 'foto' and (
    (select public.is_coordinatore()) or name = (select public.mio_profilo_id())::text || '.jpg'));

-- ============ Voci iniziali ============

insert into public.fasce (nome, sede, colore, ordine) values
  ('1ª–2ª elementare', 'Luino', '#15803D', 1),
  ('3ª–5ª elementare', 'Luino', '#DB2777', 2),
  ('Medie', 'Creva', '#7C3AED', 3);

insert into public.fasce_orarie (nome, ordine) values
  ('Mattina', 1), ('Pranzo', 2), ('Pomeriggio', 3);

insert into public.ambiti_rubrica (nome, ordine) values
  ('Direzione', 1), ('Coordinatori di fascia', 2), ('Segreteria', 3), ('Primo soccorso', 4),
  ('Laboratori', 5), ('Giochi', 6), ('Mensa e cucina', 7), ('Gite', 8), ('Pulizie', 9);

-- Scadenza presenze: mercoledì precedente ore 23:59; verifica: venerdì 14:00 – domenica 23:59 (ora italiana)
insert into public.settimane (numero, inizio, fine, scadenza_presenze, verifica_apertura, verifica_chiusura) values
  (1, '2027-06-09', '2027-06-11', '2027-06-02 23:59:59 Europe/Rome', '2027-06-11 14:00 Europe/Rome', '2027-06-13 23:59:59 Europe/Rome'),
  (2, '2027-06-14', '2027-06-18', '2027-06-09 23:59:59 Europe/Rome', '2027-06-18 14:00 Europe/Rome', '2027-06-20 23:59:59 Europe/Rome'),
  (3, '2027-06-21', '2027-06-25', '2027-06-16 23:59:59 Europe/Rome', '2027-06-25 14:00 Europe/Rome', '2027-06-27 23:59:59 Europe/Rome'),
  (4, '2027-06-28', '2027-07-02', '2027-06-23 23:59:59 Europe/Rome', '2027-07-02 14:00 Europe/Rome', '2027-07-04 23:59:59 Europe/Rome'),
  (5, '2027-07-05', '2027-07-09', '2027-06-30 23:59:59 Europe/Rome', '2027-07-09 14:00 Europe/Rome', '2027-07-11 23:59:59 Europe/Rome');
