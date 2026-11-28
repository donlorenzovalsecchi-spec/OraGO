-- Chiavi VAPID per le notifiche push, generate dalla Edge Function al primo uso.
-- Schema "privato": non esposto dalle API, accessibile solo a service_role (Edge Function).
create schema if not exists privato;
revoke all on schema privato from public, anon, authenticated;
grant usage on schema privato to service_role;

create table privato.chiavi_push (
  id boolean primary key default true check (id), -- una sola riga
  public_key text not null,
  private_key text not null,
  created_at timestamptz not null default now()
);
alter table privato.chiavi_push enable row level security;
revoke all on privato.chiavi_push from public, anon, authenticated;
grant select, insert on privato.chiavi_push to service_role;

-- Accesso alle chiavi per la Edge Function (service_role) tramite RPC nello schema pubblico
create or replace function public.chiavi_push_leggi()
returns table (public_key text, private_key text)
language sql security definer set search_path = ''
as $$ select public_key, private_key from privato.chiavi_push $$;

create or replace function public.chiavi_push_salva(p_public text, p_private text)
returns void language sql security definer set search_path = ''
as $$ insert into privato.chiavi_push (public_key, private_key) values (p_public, p_private) on conflict (id) do nothing $$;

revoke execute on function public.chiavi_push_leggi(), public.chiavi_push_salva(text, text) from public, anon, authenticated;
grant execute on function public.chiavi_push_leggi(), public.chiavi_push_salva(text, text) to service_role;
