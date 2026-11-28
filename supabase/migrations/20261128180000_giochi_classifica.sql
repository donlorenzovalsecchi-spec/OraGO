-- Giochi proposti dagli animatori negli slot decisi dal coordinatore, classifica delle squadre
-- con storico, contenuti fissati nella home.

-- ============ Liste: campi da gioco e tipi di gioco ============

create table public.campi (
  id smallint generated always as identity primary key,
  nome text not null unique,
  sede text check (sede in ('Luino', 'Creva')),
  ordine smallint not null default 0,
  attivo boolean not null default true
);

-- Punti per posizione: punti[1] al primo, punti[2] al secondo… oltre l'ultima posizione 0 punti
create table public.tipi_gioco (
  id smallint generated always as identity primary key,
  nome text not null unique,
  punti integer[] not null check (cardinality(punti) between 1 and 20),
  ordine smallint not null default 0
);
insert into public.tipi_gioco (nome, punti, ordine) values
  ('Giocone', '{200,150,100,50}', 1),
  ('Gioco', '{100,80,60,40}', 2),
  ('Giochino', '{50,30,20,10}', 3);

-- ============ Slot e giochi ============

create table public.slot_giochi (
  id uuid primary key default gen_random_uuid(),
  giorno date not null,
  ora_inizio time not null,
  ora_fine time not null check (ora_fine > ora_inizio),
  fascia_id smallint references public.fasce (id) on delete cascade, -- null = tutte le fasce
  tipo_gioco_id smallint references public.tipi_gioco (id) on delete set null, -- tipo suggerito
  note text
);
create index slot_giochi_giorno_idx on public.slot_giochi (giorno);
create index slot_giochi_fascia_idx on public.slot_giochi (fascia_id);
create index slot_giochi_tipo_idx on public.slot_giochi (tipo_gioco_id);

create table public.giochi (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null references public.slot_giochi (id) on delete cascade,
  proponente_id uuid default public.mio_profilo_id() references public.profili (id) on delete set null,
  nome text not null check (length(trim(nome)) between 2 and 120),
  fascia_id smallint not null references public.fasce (id) on delete cascade,
  tipo_gioco_id smallint not null references public.tipi_gioco (id),
  campo_id smallint references public.campi (id) on delete set null,
  regole text not null check (length(trim(regole)) >= 5),
  vittoria text not null check (length(trim(vittoria)) >= 3),
  spiegatore_id uuid references public.profili (id) on delete set null,
  -- [{ "compito": "Arbitro", "quanti": 1, "per": "squadra" | "gioco" }]
  compiti jsonb not null default '[]',
  materiale text,
  stato text not null default 'proposto' check (stato in ('proposto', 'approvato', 'rifiutato')),
  nota_coordinatore text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index giochi_slot_idx on public.giochi (slot_id);
create index giochi_proponente_idx on public.giochi (proponente_id);
create index giochi_fascia_idx on public.giochi (fascia_id);
create index giochi_tipo_idx on public.giochi (tipo_gioco_id);
create index giochi_campo_idx on public.giochi (campo_id);
create index giochi_spiegatore_idx on public.giochi (spiegatore_id);
create trigger giochi_updated before update on public.giochi
  for each row execute function public.tocca_updated_at();

-- Un campo non può avere due giochi (non rifiutati) in orari che si sovrappongono
create or replace function public.campo_occupato(p_campo smallint, p_slot uuid, p_escludi uuid default null)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.giochi g
    join public.slot_giochi s on s.id = g.slot_id
    join public.slot_giochi mio on mio.id = p_slot
    where g.campo_id = p_campo and g.stato <> 'rifiutato'
      and g.id is distinct from p_escludi
      and s.giorno = mio.giorno and s.ora_inizio < mio.ora_fine and mio.ora_inizio < s.ora_fine)
$$;
revoke execute on function public.campo_occupato(smallint, uuid, uuid) from public, anon;
grant execute on function public.campo_occupato(smallint, uuid, uuid) to authenticated;

create or replace function public.controlla_gioco()
returns trigger language plpgsql set search_path = ''
as $$ begin
  if new.campo_id is not null and new.stato <> 'rifiutato'
     and public.campo_occupato(new.campo_id, new.slot_id, new.id) then
    raise exception 'Il campo scelto è già occupato in quell''orario: scegline un altro';
  end if;
  return new;
end $$;
create trigger giochi_controllo before insert or update on public.giochi
  for each row execute function public.controlla_gioco();

-- Animatori attivi di una fascia (per scegliere chi spiega il gioco), senza altri dati personali
create or replace function public.animatori_fascia(f smallint)
returns table (id uuid, nome text, cognome text)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.nome, p.cognome from public.profili p
  where (select auth.uid()) is not null and p.attivo and p.fascia_id = f
  order by p.cognome, p.nome
$$;
revoke execute on function public.animatori_fascia(smallint) from public, anon;
grant execute on function public.animatori_fascia(smallint) to authenticated;

-- ============ Classifica ============

-- Animatori autorizzati dal coordinatore a inserire punteggi
create table public.segnapunti (
  profilo_id uuid primary key references public.profili (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_segnapunti()
returns boolean language sql stable security definer set search_path = ''
as $$ select public.is_coordinatore() or exists (
  select 1 from public.segnapunti where profilo_id = public.mio_profilo_id()) $$;
revoke execute on function public.is_segnapunti() from public, anon;
grant execute on function public.is_segnapunti() to authenticated;

create table public.punteggi (
  id uuid primary key default gen_random_uuid(),
  risultato_id uuid not null default gen_random_uuid(), -- raggruppa le righe dello stesso gioco
  fascia_id smallint not null references public.fasce (id) on delete cascade,
  squadra_id smallint not null references public.squadre (id) on delete cascade,
  giorno date not null default (now() at time zone 'Europe/Rome')::date,
  gioco_id uuid references public.giochi (id) on delete set null, -- null = gioco fatto al momento o penalità
  nome_gioco text not null,
  tipo_gioco_id smallint references public.tipi_gioco (id) on delete set null,
  posizione smallint check (posizione is null or posizione >= 1), -- null = penalità o bonus
  punti integer not null,
  motivo text,
  inserito_da uuid default public.mio_profilo_id() references public.profili (id) on delete set null,
  created_at timestamptz not null default now(),
  annullato boolean not null default false,
  modificato_il timestamptz,
  modificato_da uuid references public.profili (id) on delete set null
);
create index punteggi_fascia_idx on public.punteggi (fascia_id, annullato);
create index punteggi_squadra_idx on public.punteggi (squadra_id);
create index punteggi_gioco_idx on public.punteggi (gioco_id);
create index punteggi_tipo_idx on public.punteggi (tipo_gioco_id);
create index punteggi_inserito_idx on public.punteggi (inserito_da);
create index punteggi_modificato_idx on public.punteggi (modificato_da);
create index punteggi_risultato_idx on public.punteggi (risultato_id);

-- Storico di ogni inserimento, modifica, annullamento: lo legge solo il coordinatore
create table public.punteggi_storico (
  id bigint generated always as identity primary key,
  punteggio_id uuid not null,
  azione text not null check (azione in ('inserito', 'modificato', 'annullato', 'ripristinato')),
  punti_prima integer,
  punti_dopo integer,
  motivo text,
  autore_id uuid references public.profili (id) on delete set null,
  il timestamptz not null default now()
);
create index punteggi_storico_punteggio_idx on public.punteggi_storico (punteggio_id);
create index punteggi_storico_autore_idx on public.punteggi_storico (autore_id);

create or replace function public.registra_storico_punteggio()
returns trigger language plpgsql security definer set search_path = ''
as $$ begin
  if tg_op = 'INSERT' then
    insert into public.punteggi_storico (punteggio_id, azione, punti_dopo, motivo, autore_id)
    values (new.id, 'inserito', new.punti, new.motivo, public.mio_profilo_id());
  elsif old.annullato is distinct from new.annullato then
    insert into public.punteggi_storico (punteggio_id, azione, punti_prima, punti_dopo, motivo, autore_id)
    values (new.id, case when new.annullato then 'annullato' else 'ripristinato' end, old.punti, new.punti, new.motivo, public.mio_profilo_id());
  elsif old.punti is distinct from new.punti or old.squadra_id is distinct from new.squadra_id or old.motivo is distinct from new.motivo then
    new.modificato_il = now();
    new.modificato_da = public.mio_profilo_id();
    insert into public.punteggi_storico (punteggio_id, azione, punti_prima, punti_dopo, motivo, autore_id)
    values (new.id, 'modificato', old.punti, new.punti, new.motivo, public.mio_profilo_id());
  end if;
  return new;
end $$;
revoke execute on function public.registra_storico_punteggio() from public, anon, authenticated;
create trigger punteggi_storico_ins after insert on public.punteggi
  for each row execute function public.registra_storico_punteggio();
create trigger punteggi_storico_upd before update on public.punteggi
  for each row execute function public.registra_storico_punteggio();

-- Risultato di un gioco: posizioni per squadra (parimerito = stessa posizione, la successiva salta:
-- 1, 1, 3, 4). Punti del tipo di gioco per posizione; oltre l'ultima posizione prevista 0 punti.
create or replace function public.registra_risultato(
  p_fascia smallint, p_gioco uuid, p_nome text, p_tipo smallint, p_giorno date, p_posizioni jsonb)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  ris uuid := gen_random_uuid();
  tabella integer[];
  r jsonb;
  pos smallint;
begin
  if not public.is_segnapunti() then raise exception 'Non sei autorizzato a inserire punteggi'; end if;
  select punti into tabella from public.tipi_gioco where id = p_tipo;
  if tabella is null then raise exception 'Scegli il tipo di gioco'; end if;
  if length(trim(coalesce(p_nome, ''))) < 2 then raise exception 'Scrivi il nome del gioco'; end if;
  if jsonb_array_length(p_posizioni) < 1 then raise exception 'Indica almeno una squadra'; end if;
  for r in select * from jsonb_array_elements(p_posizioni) loop
    pos := (r->>'posizione')::smallint;
    if pos is null or pos < 1 then raise exception 'Posizione non valida'; end if;
    if not exists (select 1 from public.squadre s where s.id = (r->>'squadra')::smallint and s.fascia_id = p_fascia) then
      raise exception 'Squadra non valida per questa fascia';
    end if;
    insert into public.punteggi (risultato_id, fascia_id, squadra_id, giorno, gioco_id, nome_gioco, tipo_gioco_id, posizione, punti)
    values (ris, p_fascia, (r->>'squadra')::smallint, coalesce(p_giorno, (now() at time zone 'Europe/Rome')::date), p_gioco,
            trim(p_nome), p_tipo, pos, coalesce(tabella[pos], 0));
  end loop;
  return ris;
end $$;
revoke execute on function public.registra_risultato(smallint, uuid, text, smallint, date, jsonb) from public, anon;
grant execute on function public.registra_risultato(smallint, uuid, text, smallint, date, jsonb) to authenticated;

-- Penalità (punti negativi) o bonus a una squadra, con il motivo
create or replace function public.registra_penalita(p_squadra smallint, p_punti integer, p_motivo text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare nuovo uuid; f smallint;
begin
  if not public.is_segnapunti() then raise exception 'Non sei autorizzato a inserire punteggi'; end if;
  if p_punti = 0 then raise exception 'I punti non possono essere zero'; end if;
  if length(trim(coalesce(p_motivo, ''))) < 3 then raise exception 'Scrivi il motivo'; end if;
  select fascia_id into f from public.squadre where id = p_squadra;
  if f is null then raise exception 'Squadra non valida'; end if;
  insert into public.punteggi (fascia_id, squadra_id, nome_gioco, punti, motivo)
  values (f, p_squadra, case when p_punti < 0 then 'Penalità' else 'Bonus' end, p_punti, trim(p_motivo))
  returning id into nuovo;
  return nuovo;
end $$;
revoke execute on function public.registra_penalita(smallint, integer, text) from public, anon;
grant execute on function public.registra_penalita(smallint, integer, text) to authenticated;

-- ============ Home: contenuti fissati dal coordinatore ============

create table public.contenuti_home (
  id uuid primary key default gen_random_uuid(),
  titolo text not null check (length(titolo) between 1 and 100),
  testo text check (length(testo) <= 1000),
  link text check (link is null or link like '/%' or link like 'https://%'),
  fascia_id smallint references public.fasce (id) on delete cascade, -- null = tutti
  dal date,
  al date,
  ordine smallint not null default 0,
  created_at timestamptz not null default now()
);
create index contenuti_home_fascia_idx on public.contenuti_home (fascia_id);

-- ============ Permessi ============

revoke all on public.campi, public.tipi_gioco, public.slot_giochi, public.giochi, public.segnapunti,
  public.punteggi, public.punteggi_storico, public.contenuti_home from anon;
grant select, insert, update, delete on public.campi, public.tipi_gioco, public.slot_giochi, public.giochi,
  public.segnapunti, public.punteggi, public.punteggi_storico, public.contenuti_home to authenticated;
alter table public.campi enable row level security;
alter table public.tipi_gioco enable row level security;
alter table public.slot_giochi enable row level security;
alter table public.giochi enable row level security;
alter table public.segnapunti enable row level security;
alter table public.punteggi enable row level security;
alter table public.punteggi_storico enable row level security;
alter table public.contenuti_home enable row level security;

-- Liste leggibili da tutti, scritte dal coordinatore
do $$
declare t text;
begin
  foreach t in array array['campi', 'tipi_gioco', 'slot_giochi', 'segnapunti', 'contenuti_home'] loop
    execute format('create policy "%1$s: lettura" on public.%1$I for select to authenticated using (true)', t);
    execute format('create policy "%1$s: inserimento coord" on public.%1$I for insert to authenticated with check ((select public.is_coordinatore()))', t);
    execute format('create policy "%1$s: modifica coord" on public.%1$I for update to authenticated using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()))', t);
    execute format('create policy "%1$s: cancellazione coord" on public.%1$I for delete to authenticated using ((select public.is_coordinatore()))', t);
  end loop;
end $$;

-- Giochi: approvati visibili a tutti; le proposte a chi le ha fatte, a chi spiega e al coordinatore
create policy "giochi: lettura" on public.giochi for select to authenticated
  using (stato = 'approvato' or proponente_id = (select public.mio_profilo_id())
    or spiegatore_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
create policy "giochi: proposta" on public.giochi for insert to authenticated
  with check ((select public.is_coordinatore())
    or (proponente_id = (select public.mio_profilo_id()) and stato = 'proposto' and nota_coordinatore is null));
create policy "giochi: modifica" on public.giochi for update to authenticated
  using ((select public.is_coordinatore()) or (proponente_id = (select public.mio_profilo_id()) and stato = 'proposto'))
  with check ((select public.is_coordinatore()) or (proponente_id = (select public.mio_profilo_id()) and stato = 'proposto'));
create policy "giochi: cancellazione" on public.giochi for delete to authenticated
  using ((select public.is_coordinatore()) or (proponente_id = (select public.mio_profilo_id()) and stato = 'proposto'));

-- Punteggi: classifica visibile a tutti; si inseriscono con le funzioni; modifica e annullamento solo coordinatore
create policy "punteggi: lettura" on public.punteggi for select to authenticated using (true);
create policy "punteggi: inserimento coord" on public.punteggi for insert to authenticated with check ((select public.is_coordinatore()));
create policy "punteggi: modifica coord" on public.punteggi for update to authenticated
  using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));

create policy "punteggi_storico: lettura coord" on public.punteggi_storico for select to authenticated
  using ((select public.is_coordinatore()));
