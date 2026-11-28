-- Classifica delle buone azioni: punti inseriti solo dai coordinatori, separati da quelli dei giochi.
-- Il premio settimanale (400 punti alla squadra con più punti buone azioni, a pari merito a tutte)
-- si calcola nell'app a settimana finita, così resta giusto anche se un punteggio viene corretto.

alter table public.punteggi
  add column categoria text not null default 'giochi' check (categoria in ('giochi', 'buone_azioni'));

create or replace function public.registra_buona_azione(p_squadra smallint, p_punti integer, p_motivo text, p_giorno date default null)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare nuovo uuid; f smallint;
begin
  if not public.is_coordinatore() then raise exception 'Solo i coordinatori possono dare punti buone azioni'; end if;
  if p_punti = 0 then raise exception 'I punti non possono essere zero'; end if;
  if length(trim(coalesce(p_motivo, ''))) < 3 then raise exception 'Scrivi il motivo'; end if;
  select fascia_id into f from public.squadre where id = p_squadra;
  if f is null then raise exception 'Squadra non valida'; end if;
  insert into public.punteggi (fascia_id, squadra_id, giorno, nome_gioco, punti, motivo, categoria)
  values (f, p_squadra, coalesce(p_giorno, (now() at time zone 'Europe/Rome')::date), 'Buona azione', p_punti, trim(p_motivo), 'buone_azioni')
  returning id into nuovo;
  return nuovo;
end $$;
revoke execute on function public.registra_buona_azione(smallint, integer, text, date) from public, anon;
grant execute on function public.registra_buona_azione(smallint, integer, text, date) to authenticated;
