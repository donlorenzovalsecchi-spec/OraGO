-- Fase 3 – Ascolto: segnalazioni, verifiche (questionari e risposte), avvisi e notifiche push.

-- ============ Segnalazioni ============

create table public.categorie_segnalazione (
  id smallint generated always as identity primary key,
  nome text not null unique,
  solo_adulti boolean not null default false,
  ordine smallint not null default 0,
  attiva boolean not null default true
);

create table public.segnalazioni (
  id uuid primary key default gen_random_uuid(),
  autore_id uuid not null default public.mio_profilo_id() references public.profili (id) on delete cascade,
  giorno date not null default (now() at time zone 'Europe/Rome')::date,
  categoria_id smallint not null references public.categorie_segnalazione (id),
  gravita text not null default 'informazione' check (gravita in ('informazione', 'attenzione', 'urgente')),
  fascia_id smallint references public.fasce (id) on delete set null,
  sede text check (sede in ('Luino', 'Creva')),
  squadra text,
  testo text not null check (length(testo) between 3 and 4000),
  stato text not null default 'nuova' check (stato in ('nuova', 'gestita')),
  nota_coordinatore text,
  gestita_il timestamptz,
  created_at timestamptz not null default now()
);
create index segnalazioni_autore_idx on public.segnalazioni (autore_id);
create index segnalazioni_categoria_idx on public.segnalazioni (categoria_id);
create index segnalazioni_fascia_idx on public.segnalazioni (fascia_id);
create index segnalazioni_stato_idx on public.segnalazioni (stato, created_at desc);

-- ============ Verifiche ============

create table public.questionari (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('settimanale', 'finale')),
  settimana smallint references public.settimane (numero) on delete cascade,
  titolo text not null,
  -- [{ "id": "…", "testo": "…", "tipo": "voto" | "aperta" | "scelta", "opzioni": ["…"] }]
  domande jsonb not null default '[]',
  apertura timestamptz, -- per la finale: null = dall'ultimo giorno di presenza di ciascuno
  chiusura timestamptz not null,
  unique (tipo, settimana)
);
create index questionari_settimana_idx on public.questionari (settimana);

create table public.verifica_finale_anticipi (
  profilo_id uuid primary key references public.profili (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.risposte (
  id uuid primary key default gen_random_uuid(),
  questionario_id uuid not null references public.questionari (id) on delete cascade,
  profilo_id uuid not null default public.mio_profilo_id() references public.profili (id) on delete cascade,
  -- { "<id domanda>": { "voto": 1-5, "commento": "…", "testo": "…", "scelta": "…" } }
  risposte jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (questionario_id, profilo_id)
);
create index risposte_profilo_idx on public.risposte (profilo_id);
create trigger risposte_updated before update on public.risposte
  for each row execute function public.tocca_updated_at();

-- Apertura della verifica finale per una persona: dal suo ultimo giorno di presenza (ore 14), o anticipata dal coordinatore
create or replace function public.apertura_finale(p uuid)
returns timestamptz language sql stable security definer set search_path = ''
as $$
  select case
    when exists (select 1 from public.verifica_finale_anticipi a where a.profilo_id = p) then '-infinity'::timestamptz
    else (select ((max(pr.giorno))::timestamp + time '14:00') at time zone 'Europe/Rome' from public.presenze pr where pr.profilo_id = p)
  end
$$;

-- Vero se il questionario è aperto per l'utente collegato
create or replace function public.questionario_aperto(q uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.questionari x
    where x.id = q and now() <= x.chiusura
      and now() >= coalesce(x.apertura, public.apertura_finale(public.mio_profilo_id()), 'infinity'::timestamptz))
$$;

revoke execute on function public.apertura_finale(uuid), public.questionario_aperto(uuid) from public, anon;
grant execute on function public.apertura_finale(uuid), public.questionario_aperto(uuid) to authenticated;

-- ============ Avvisi e notifiche push ============

create table public.notifiche (
  id uuid primary key default gen_random_uuid(),
  autore_id uuid references public.profili (id) on delete set null,
  titolo text not null check (length(titolo) between 1 and 80),
  testo text not null check (length(testo) between 1 and 500),
  link text check (link is null or link like '/%'),
  destinatari text not null default 'tutti' check (destinatari in ('tutti', 'animatori', 'volontari', 'coordinatori')),
  fascia_id smallint references public.fasce (id) on delete set null,
  dispositivi_raggiunti integer not null default 0,
  created_at timestamptz not null default now()
);
create index notifiche_autore_idx on public.notifiche (autore_id);
create index notifiche_fascia_idx on public.notifiche (fascia_id);
create index notifiche_data_idx on public.notifiche (created_at desc);

create table public.push_iscrizioni (
  id uuid primary key default gen_random_uuid(),
  profilo_id uuid not null default public.mio_profilo_id() references public.profili (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  dispositivo text,
  created_at timestamptz not null default now()
);
create index push_iscrizioni_profilo_idx on public.push_iscrizioni (profilo_id);

-- Vero se una notifica con questi destinatari è per il profilo indicato
create or replace function public.notifica_per(dest text, fascia smallint, p uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profili pr where pr.id = p and pr.attivo
      and (fascia is null or pr.fascia_id = fascia)
      and case dest
        when 'tutti' then true
        when 'animatori' then pr.tipo = 'animatore'
        when 'volontari' then pr.tipo = 'volontario'
        when 'coordinatori' then pr.ruolo = 'coordinatore'
        else false
      end)
$$;
revoke execute on function public.notifica_per(text, smallint, uuid) from public, anon;
grant execute on function public.notifica_per(text, smallint, uuid) to authenticated;

-- Per il coordinatore: quante persone e quanti dispositivi hanno attivato le notifiche
create or replace function public.statistiche_push()
returns table (persone bigint, dispositivi bigint)
language sql stable security definer set search_path = ''
as $$
  select count(distinct profilo_id), count(*) from public.push_iscrizioni where (select public.is_coordinatore())
$$;
revoke execute on function public.statistiche_push() from public, anon;
grant execute on function public.statistiche_push() to authenticated;

-- ============ Permessi ============

revoke all on public.categorie_segnalazione, public.segnalazioni, public.questionari, public.verifica_finale_anticipi,
  public.risposte, public.notifiche, public.push_iscrizioni from anon;
grant select, insert, update, delete on public.categorie_segnalazione, public.segnalazioni, public.questionari,
  public.verifica_finale_anticipi, public.risposte, public.notifiche, public.push_iscrizioni to authenticated;

alter table public.categorie_segnalazione enable row level security;
alter table public.segnalazioni enable row level security;
alter table public.questionari enable row level security;
alter table public.verifica_finale_anticipi enable row level security;
alter table public.risposte enable row level security;
alter table public.notifiche enable row level security;
alter table public.push_iscrizioni enable row level security;

-- Categorie: "Buone azioni" (solo_adulti) visibile solo a volontari e coordinatori
create policy "categorie: lettura" on public.categorie_segnalazione for select to authenticated
  using (not solo_adulti or (select public.is_adulto()));
create policy "categorie: inserimento coord" on public.categorie_segnalazione for insert to authenticated
  with check ((select public.is_coordinatore()));
create policy "categorie: modifica coord" on public.categorie_segnalazione for update to authenticated
  using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "categorie: cancellazione coord" on public.categorie_segnalazione for delete to authenticated
  using ((select public.is_coordinatore()));

-- Segnalazioni: l'autore vede le proprie, il coordinatore tutte e le gestisce
create policy "segnalazioni: lettura" on public.segnalazioni for select to authenticated
  using (autore_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
create policy "segnalazioni: inserimento" on public.segnalazioni for insert to authenticated
  with check (
    autore_id = (select public.mio_profilo_id())
    and stato = 'nuova' and nota_coordinatore is null and gestita_il is null
    and exists (select 1 from public.categorie_segnalazione c where c.id = categoria_id and c.attiva
                and (not c.solo_adulti or (select public.is_adulto()))));
create policy "segnalazioni: modifica coord" on public.segnalazioni for update to authenticated
  using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "segnalazioni: cancellazione coord" on public.segnalazioni for delete to authenticated
  using ((select public.is_coordinatore()));

-- Questionari e anticipi: lettura per tutti (anticipi: il proprio), scrittura del coordinatore
create policy "questionari: lettura" on public.questionari for select to authenticated using (true);
create policy "questionari: inserimento coord" on public.questionari for insert to authenticated
  with check ((select public.is_coordinatore()));
create policy "questionari: modifica coord" on public.questionari for update to authenticated
  using ((select public.is_coordinatore())) with check ((select public.is_coordinatore()));
create policy "questionari: cancellazione coord" on public.questionari for delete to authenticated
  using ((select public.is_coordinatore()));

create policy "anticipi: lettura" on public.verifica_finale_anticipi for select to authenticated
  using (profilo_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
create policy "anticipi: inserimento coord" on public.verifica_finale_anticipi for insert to authenticated
  with check ((select public.is_coordinatore()));
create policy "anticipi: cancellazione coord" on public.verifica_finale_anticipi for delete to authenticated
  using ((select public.is_coordinatore()));

-- Risposte: ognuno le proprie (una per questionario, finché è aperto), il coordinatore legge tutte
create policy "risposte: lettura" on public.risposte for select to authenticated
  using (profilo_id = (select public.mio_profilo_id()) or (select public.is_coordinatore()));
create policy "risposte: inserimento" on public.risposte for insert to authenticated
  with check (profilo_id = (select public.mio_profilo_id()) and public.questionario_aperto(questionario_id));
create policy "risposte: modifica" on public.risposte for update to authenticated
  using (profilo_id = (select public.mio_profilo_id()) and public.questionario_aperto(questionario_id))
  with check (profilo_id = (select public.mio_profilo_id()) and public.questionario_aperto(questionario_id));
create policy "risposte: cancellazione coord" on public.risposte for delete to authenticated
  using ((select public.is_coordinatore()));

-- Notifiche: ognuno quelle destinate a sé, il coordinatore tutte. Le scrive solo la Edge Function (service_role).
create policy "notifiche: lettura" on public.notifiche for select to authenticated
  using ((select public.is_coordinatore()) or public.notifica_per(destinatari, fascia_id, (select public.mio_profilo_id())));
create policy "notifiche: cancellazione coord" on public.notifiche for delete to authenticated
  using ((select public.is_coordinatore()));

-- Iscrizioni push: ognuno le proprie
create policy "push: lettura" on public.push_iscrizioni for select to authenticated
  using (profilo_id = (select public.mio_profilo_id()));
create policy "push: inserimento" on public.push_iscrizioni for insert to authenticated
  with check (profilo_id = (select public.mio_profilo_id()));
create policy "push: modifica" on public.push_iscrizioni for update to authenticated
  using (profilo_id = (select public.mio_profilo_id())) with check (profilo_id = (select public.mio_profilo_id()));
create policy "push: cancellazione" on public.push_iscrizioni for delete to authenticated
  using (profilo_id = (select public.mio_profilo_id()));

-- Un dispositivo che cambia utente: l'iscrizione passa al nuovo utente
create or replace function public.registra_push(p_endpoint text, p_p256dh text, p_auth text, p_dispositivo text)
returns void language plpgsql security definer set search_path = ''
as $$ begin
  if public.mio_profilo_id() is null then raise exception 'Profilo non attivo'; end if;
  insert into public.push_iscrizioni (profilo_id, endpoint, p256dh, auth, dispositivo)
  values (public.mio_profilo_id(), p_endpoint, p_p256dh, p_auth, p_dispositivo)
  on conflict (endpoint) do update set profilo_id = excluded.profilo_id, p256dh = excluded.p256dh,
    auth = excluded.auth, dispositivo = excluded.dispositivo, created_at = now();
end $$;
revoke execute on function public.registra_push(text, text, text, text) from public, anon;
grant execute on function public.registra_push(text, text, text, text) to authenticated;

-- ============ Voci iniziali ============

insert into public.categorie_segnalazione (nome, solo_adulti, ordine) values
  ('Salute o infortunio', false, 1), ('Comportamento', false, 2), ('Rapporto con le famiglie', false, 3),
  ('Materiali e struttura', false, 4), ('Oggetti smarriti', false, 5), ('Altro', false, 6), ('Buone azioni', true, 7);

insert into public.questionari (tipo, settimana, titolo, domande, apertura, chiusura)
select 'settimanale', s.numero, 'Verifica della settimana ' || s.numero,
  '[{"id":"settimana","testo":"Come è andata la settimana","tipo":"voto"},
    {"id":"ragazzi","testo":"Rapporto con i ragazzi","tipo":"voto"},
    {"id":"animatori","testo":"Rapporto con gli altri animatori","tipo":"voto"},
    {"id":"responsabili","testo":"Rapporto con i responsabili","tipo":"voto"},
    {"id":"squadra","testo":"Collaborazione nella squadra","tipo":"voto"},
    {"id":"organizzazione","testo":"Organizzazione e comunicazioni","tipo":"voto"},
    {"id":"bene","testo":"Cosa è andato bene","tipo":"aperta"},
    {"id":"migliorare","testo":"Cosa miglioreresti","tipo":"aperta"},
    {"id":"momento","testo":"Un momento che ti porti a casa","tipo":"aperta"}]'::jsonb,
  s.verifica_apertura, s.verifica_chiusura
from public.settimane s;

insert into public.questionari (tipo, settimana, titolo, domande, apertura, chiusura) values
  ('finale', null, 'Verifica finale dell''Oratorio Estivo 2027',
  '[{"id":"esperienza","testo":"Esperienza complessiva","tipo":"voto"},
    {"id":"crescita","testo":"Crescita personale","tipo":"voto"},
    {"id":"ragazzi","testo":"Rapporto con i ragazzi","tipo":"voto"},
    {"id":"animatori","testo":"Rapporto con gli altri animatori","tipo":"voto"},
    {"id":"responsabili","testo":"Rapporto con i responsabili","tipo":"voto"},
    {"id":"cambiare","testo":"Cosa cambieresti per il 2028","tipo":"aperta"},
    {"id":"disponibilita","testo":"Sei disponibile per il prossimo anno?","tipo":"scelta","opzioni":["Sì","Forse","No"]},
    {"id":"altro","testo":"Vuoi aggiungere qualcosa?","tipo":"aperta"}]'::jsonb,
  null, '2027-07-16 23:59:59 Europe/Rome');
