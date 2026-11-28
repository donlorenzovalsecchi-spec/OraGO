-- Fase 2 – Organizzazione: presenze, laboratori, servizi, turni.

-- ============ Presenze ============

create table public.presenze (
  id uuid primary key default gen_random_uuid(),
  profilo_id uuid not null references public.profili (id) on delete cascade,
  giorno date not null,
  fascia_oraria_id smallint not null references public.fasce_orarie (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (profilo_id, giorno, fascia_oraria_id)
);
create index presenze_giorno_idx on public.presenze (giorno);
create index presenze_fascia_oraria_idx on public.presenze (fascia_oraria_id);

-- Chi ha confermato la settimana (anche senza nessuna presenza)
create table public.presenze_conferme (
  profilo_id uuid not null references public.profili (id) on delete cascade,
  settimana smallint not null references public.settimane (numero) on delete cascade,
  confermata_il timestamptz not null default now(),
  primary key (profilo_id, settimana)
);
create index presenze_conferme_settimana_idx on public.presenze_conferme (settimana);

-- Vero se il giorno appartiene a una settimana la cui scadenza non è ancora passata
create or replace function public.presenze_aperte(g date)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.settimane s where g between s.inizio and s.fine and now() <= s.scadenza_presenze) $$;

create or replace function public.settimana_aperta(n smallint)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.settimane s where s.numero = n and now() <= s.scadenza_presenze) $$;

revoke execute on function public.presenze_aperte(date), public.settimana_aperta(smallint) from public, anon;
grant execute on function public.presenze_aperte(date), public.settimana_aperta(smallint) to authenticated;

-- ============ Laboratori ============

create table public.laboratori (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  sede text not null check (sede in ('Luino', 'Creva')),
  giorni smallint[] not null default '{}', -- 1 = lunedì … 5 = venerdì
  ora_inizio time,
  ora_fine time,
  luogo text,
  responsabile text,
  materiale text,
  attivo boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.laboratori_animatori (
  laboratorio_id uuid not null references public.laboratori (id) on delete cascade,
  profilo_id uuid not null references public.profili (id) on delete cascade,
  primary key (laboratorio_id, profilo_id)
);
create index laboratori_animatori_profilo_idx on public.laboratori_animatori (profilo_id);

-- ============ Servizi e turni ============

create table public.servizi (
  id smallint generated always as identity primary key,
  nome text not null unique,
  ordine smallint not null default 0,
  attivo boolean not null default true
);

create table public.turni (
  id uuid primary key default gen_random_uuid(),
  giorno date not null,
  sede text not null check (sede in ('Luino', 'Creva')),
  servizio_id smallint not null references public.servizi (id) on delete cascade,
  fascia_oraria_id smallint not null references public.fasce_orarie (id) on delete cascade,
  profilo_id uuid not null references public.profili (id) on delete cascade,
  unique (giorno, sede, servizio_id, fascia_oraria_id, profilo_id)
);
create index turni_giorno_idx on public.turni (giorno);
create index turni_servizio_idx on public.turni (servizio_id);
create index turni_fascia_oraria_idx on public.turni (fascia_oraria_id);
create index turni_profilo_idx on public.turni (profilo_id);

-- ============ Permessi ============

revoke all on public.presenze, public.presenze_conferme, public.laboratori, public.laboratori_animatori,
  public.servizi, public.turni from anon;
grant select, insert, update, delete on public.presenze, public.presenze_conferme, public.laboratori,
  public.laboratori_animatori, public.servizi, public.turni to authenticated;

alter table public.presenze enable row level security;
alter table public.presenze_conferme enable row level security;
alter table public.laboratori enable row level security;
alter table public.laboratori_animatori enable row level security;
alter table public.servizi enable row level security;
alter table public.turni enable row level security;

-- Presenze: ognuno le proprie fino alla scadenza, il coordinatore sempre
create policy "presenze: lettura" on public.presenze for select to authenticated
  using (profilo_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
create policy "presenze: inserimento" on public.presenze for insert to authenticated
  with check ((select public.is_coordinatore())
    or (profilo_id = (select public.mio_profilo_id()) and public.presenze_aperte(giorno)));
create policy "presenze: cancellazione" on public.presenze for delete to authenticated
  using ((select public.is_coordinatore())
    or (profilo_id = (select public.mio_profilo_id()) and public.presenze_aperte(giorno)));

create policy "conferme: lettura" on public.presenze_conferme for select to authenticated
  using (profilo_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
create policy "conferme: inserimento" on public.presenze_conferme for insert to authenticated
  with check ((select public.is_coordinatore())
    or (profilo_id = (select public.mio_profilo_id()) and public.settimana_aperta(settimana)));
create policy "conferme: modifica" on public.presenze_conferme for update to authenticated
  using ((select public.is_coordinatore())
    or (profilo_id = (select public.mio_profilo_id()) and public.settimana_aperta(settimana)))
  with check ((select public.is_coordinatore())
    or (profilo_id = (select public.mio_profilo_id()) and public.settimana_aperta(settimana)));
create policy "conferme: cancellazione coord" on public.presenze_conferme for delete to authenticated
  using ((select public.is_coordinatore()));

-- Laboratori, servizi, turni: lettura per tutti, scrittura del coordinatore
do $$
declare t text;
begin
  foreach t in array array['laboratori', 'laboratori_animatori', 'servizi', 'turni'] loop
    execute format('create policy "%1$s: lettura" on public.%1$I for select to authenticated using (true)', t);
    execute format('create policy "%1$s: inserimento coord" on public.%1$I for insert to authenticated with check ((select public.is_coordinatore()))', t);
    execute format('create policy "%1$s: modifica coord" on public.%1$I for update to authenticated using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()))', t);
    execute format('create policy "%1$s: cancellazione coord" on public.%1$I for delete to authenticated using ((select public.is_coordinatore()))', t);
  end loop;
end $$;

-- Nomi delle persone assegnate (solo nome e cognome: gli altri dati del profilo restano privati)
create or replace function public.nomi_profili(ids uuid[])
returns table (id uuid, nome text, cognome text)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.nome, p.cognome from public.profili p
  where p.id = any(ids) and (select auth.uid()) is not null
    and (exists (select 1 from public.turni t where t.profilo_id = p.id)
      or exists (select 1 from public.laboratori_animatori la where la.profilo_id = p.id)
      or (select public.is_coordinatore()))
$$;
revoke execute on function public.nomi_profili(uuid[]) from public, anon;
grant execute on function public.nomi_profili(uuid[]) to authenticated;

-- ============ Voci iniziali ============

insert into public.servizi (nome, ordine) values
  ('Accoglienza', 1), ('Mensa', 2), ('Merenda', 3), ('Pulizie', 4), ('Sorveglianza cortile', 5);
