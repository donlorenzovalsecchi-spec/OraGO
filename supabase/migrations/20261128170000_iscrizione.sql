-- Iscrizione al primo accesso: anagrafica, disponibilità teorica, squadre degli animatori.
-- Dati delicati (spesso di minorenni): li leggono solo la persona stessa e i coordinatori.

create table public.anagrafiche (
  profilo_id uuid primary key default public.mio_profilo_id() references public.profili (id) on delete cascade,
  data_nascita date not null check (data_nascita between '1940-01-01' and '2020-12-31'),
  residenza text not null check (length(trim(residenza)) between 2 and 200),
  emergenza_nome text not null check (length(trim(emergenza_nome)) between 2 and 120),
  emergenza_telefono text not null check (length(trim(emergenza_telefono)) between 6 and 30),
  scuola text,
  classe text,
  sport text,
  hobby text,
  punti_forza text,
  fragilita text,
  note_coordinatori text,
  taglia_maglia text check (taglia_maglia in ('S', 'M', 'L', 'XL', 'XXL')),
  taglia_pantaloncini text check (taglia_pantaloncini in ('S', 'M', 'L', 'XL', 'XXL')),
  completata_il timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger anagrafiche_updated before update on public.anagrafiche
  for each row execute function public.tocca_updated_at();

-- Disponibilità teorica: per settimana e fascia oraria, data all'iscrizione
create table public.disponibilita (
  profilo_id uuid not null default public.mio_profilo_id() references public.profili (id) on delete cascade,
  settimana smallint not null references public.settimane (numero) on delete cascade,
  fascia_oraria_id smallint not null references public.fasce_orarie (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profilo_id, settimana, fascia_oraria_id)
);
create index disponibilita_settimana_idx on public.disponibilita (settimana);
create index disponibilita_fascia_oraria_idx on public.disponibilita (fascia_oraria_id);

-- Squadre (dei ragazzi) con gli animatori che le guidano; servono anche per la classifica
create table public.squadre (
  id smallint generated always as identity primary key,
  nome text not null,
  colore text not null default '#2563EB',
  fascia_id smallint references public.fasce (id) on delete cascade,
  ordine smallint not null default 0,
  attiva boolean not null default true,
  unique (fascia_id, nome)
);
create index squadre_fascia_idx on public.squadre (fascia_id);

create table public.squadre_animatori (
  squadra_id smallint not null references public.squadre (id) on delete cascade,
  profilo_id uuid not null unique references public.profili (id) on delete cascade,
  primary key (squadra_id, profilo_id)
);

-- Nome, cognome e telefono li può correggere la persona stessa durante l'iscrizione
create or replace function public.aggiorna_miei_dati(p_nome text, p_cognome text, p_telefono text)
returns void language plpgsql security definer set search_path = ''
as $$ begin
  if length(trim(p_nome)) < 1 or length(trim(p_cognome)) < 1 then raise exception 'Nome e cognome sono obbligatori'; end if;
  if length(trim(coalesce(p_telefono, ''))) < 6 then raise exception 'Il numero di telefono è obbligatorio'; end if;
  update public.profili set nome = trim(p_nome), cognome = trim(p_cognome), telefono = trim(p_telefono)
   where id = public.mio_profilo_id();
end $$;
revoke execute on function public.aggiorna_miei_dati(text, text, text) from public, anon;
grant execute on function public.aggiorna_miei_dati(text, text, text) to authenticated;

-- Permessi
revoke all on public.anagrafiche, public.disponibilita, public.squadre, public.squadre_animatori from anon;
grant select, insert, update, delete on public.anagrafiche, public.disponibilita, public.squadre, public.squadre_animatori to authenticated;
alter table public.anagrafiche enable row level security;
alter table public.disponibilita enable row level security;
alter table public.squadre enable row level security;
alter table public.squadre_animatori enable row level security;

create policy "anagrafiche: lettura" on public.anagrafiche for select to authenticated
  using (profilo_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
create policy "anagrafiche: inserimento" on public.anagrafiche for insert to authenticated
  with check (profilo_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
create policy "anagrafiche: modifica" on public.anagrafiche for update to authenticated
  using (profilo_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()))
  with check (profilo_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
create policy "anagrafiche: cancellazione coord" on public.anagrafiche for delete to authenticated
  using ((select public.is_coordinatore()));

-- La propria disponibilità si cambia finché non scade la conferma delle presenze di quella settimana
create policy "disponibilita: lettura" on public.disponibilita for select to authenticated
  using (profilo_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
create policy "disponibilita: inserimento" on public.disponibilita for insert to authenticated
  with check ((select public.is_coordinatore())
    or (profilo_id = (select public.mio_profilo_id()) and public.settimana_aperta(settimana)));
create policy "disponibilita: cancellazione" on public.disponibilita for delete to authenticated
  using ((select public.is_coordinatore())
    or (profilo_id = (select public.mio_profilo_id()) and public.settimana_aperta(settimana)));

create policy "squadre: lettura" on public.squadre for select to authenticated using (true);
create policy "squadre: inserimento coord" on public.squadre for insert to authenticated with check ((select public.is_coordinatore()));
create policy "squadre: modifica coord" on public.squadre for update to authenticated
  using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "squadre: cancellazione coord" on public.squadre for delete to authenticated using ((select public.is_coordinatore()));

create policy "squadre_animatori: lettura" on public.squadre_animatori for select to authenticated using (true);
create policy "squadre_animatori: inserimento coord" on public.squadre_animatori for insert to authenticated with check ((select public.is_coordinatore()));
create policy "squadre_animatori: modifica coord" on public.squadre_animatori for update to authenticated
  using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "squadre_animatori: cancellazione coord" on public.squadre_animatori for delete to authenticated using ((select public.is_coordinatore()));
