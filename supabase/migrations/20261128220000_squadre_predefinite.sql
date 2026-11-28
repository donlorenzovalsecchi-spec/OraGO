-- Squadre predefinite: in ogni fascia Gialli, Rossi, Verdi e Blu.
-- La classifica somma i punti delle squadre con lo stesso nome in tutte le fasce.

create or replace function public.crea_squadre_predefinite(p_fascia smallint)
returns void language sql security definer set search_path = ''
as $$
  insert into public.squadre (nome, colore, fascia_id, ordine)
  values ('Gialli', '#EAB308', p_fascia, 1), ('Rossi', '#DC2626', p_fascia, 2),
         ('Verdi', '#16A34A', p_fascia, 3), ('Blu', '#2563EB', p_fascia, 4)
  on conflict (fascia_id, nome) do nothing
$$;
revoke execute on function public.crea_squadre_predefinite(smallint) from public, anon, authenticated;

-- Nuova fascia: nascono subito le quattro squadre
create or replace function public.squadre_nuova_fascia()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform public.crea_squadre_predefinite(new.id);
  return new;
end $$;
revoke execute on function public.squadre_nuova_fascia() from public, anon, authenticated;
create trigger squadre_nuova_fascia after insert on public.fasce
  for each row execute function public.squadre_nuova_fascia();

-- Il coordinatore può ricrearle (per esempio dopo l'azzeramento di fine estate)
create or replace function public.ripristina_squadre_predefinite()
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_coordinatore() then raise exception 'Solo il coordinatore può creare le squadre'; end if;
  perform public.crea_squadre_predefinite(f.id) from public.fasce f;
end $$;
revoke execute on function public.ripristina_squadre_predefinite() from public, anon;
grant execute on function public.ripristina_squadre_predefinite() to authenticated;

-- Fasce già presenti
select public.crea_squadre_predefinite(id) from public.fasce;
