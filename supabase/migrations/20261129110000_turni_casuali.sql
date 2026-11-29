-- Assegnazione casuale ed equa dei turni di servizio (richiesta del coordinatore, 29/11/2026).
-- Chi: animatori attivi presenti in quel giorno e fascia oraria, dell'oratorio della loro fascia d'età,
-- non già in un altro turno nella stessa fascia oraria e non impegnati in un gioco (che spiegano) o in un
-- laboratorio negli stessi orari. Tra questi si sceglie chi ha fatto meno volte quel servizio, poi chi ha
-- fatto meno turni in tutto, e a parità a caso: così nell'arco delle settimane girano tutti.
-- Lo storico è la tabella turni stessa (resta per tutta l'estate); i turni assegnati a caso sono segnati.

-- Orari delle fasce orarie: servono per capire chi è già impegnato in giochi e laboratori
alter table public.fasce_orarie add column ora_inizio time, add column ora_fine time;
alter table public.fasce_orarie add constraint fasce_orarie_orario_check
  check (ora_inizio is null or ora_fine is null or ora_fine > ora_inizio);
update public.fasce_orarie set ora_inizio = '07:30', ora_fine = '12:00' where nome = 'Mattina' and ora_inizio is null;
update public.fasce_orarie set ora_inizio = '12:00', ora_fine = '14:00' where nome = 'Pranzo' and ora_inizio is null;
update public.fasce_orarie set ora_inizio = '14:00', ora_fine = '18:00' where nome = 'Pomeriggio' and ora_inizio is null;

-- Servizi: in quali oratori si fanno (due = sdoppiato), quante persone servono per oratorio
-- e in quali fasce orarie (vuoto = tutte)
alter table public.servizi
  add column sedi text[] not null default '{Luino,Creva}',
  add column posti smallint not null default 1,
  add column fasce_orarie smallint[] not null default '{}';
alter table public.servizi add constraint servizi_sedi_check
  check (cardinality(sedi) >= 1 and sedi <@ array['Luino', 'Creva']);
alter table public.servizi add constraint servizi_posti_check check (posti between 1 and 30);

alter table public.turni add column automatico boolean not null default false;

-- Assegna i posti ancora liberi dal giorno p_dal al giorno p_al (compresi). Non tocca i turni già inseriti.
create or replace function public.assegna_turni_casuali(p_dal date, p_al date)
returns table (assegnati integer, scoperti integer)
language plpgsql security definer set search_path = ''
as $$
declare
  g date;
  sv public.servizi;
  fo public.fasce_orarie;
  sd text;
  mancano integer;
  scelto uuid;
  n_ass integer := 0;
  n_scop integer := 0;
begin
  if not public.is_coordinatore() then
    raise exception 'Solo il coordinatore può assegnare i turni';
  end if;
  if p_al < p_dal or p_al - p_dal > 40 then
    raise exception 'Intervallo di giorni non valido';
  end if;

  for g in
    select d::date from generate_series(p_dal, p_al, interval '1 day') d
    where exists (select 1 from public.settimane s where d::date between s.inizio and s.fine)
      and extract(isodow from d) between 1 and 5
    order by 1
  loop
    for fo in select * from public.fasce_orarie where attiva order by ordine loop
      for sv in
        select * from public.servizi
        where attivo and (cardinality(fasce_orarie) = 0 or fo.id = any(fasce_orarie))
        order by random()
      loop
        foreach sd in array sv.sedi loop
          select sv.posti - count(*) into mancano from public.turni t
            where t.giorno = g and t.sede = sd and t.servizio_id = sv.id and t.fascia_oraria_id = fo.id;
          while mancano > 0 loop
            select p.id into scelto
            from public.profili p
            join public.fasce f on f.id = p.fascia_id
            where p.attivo and p.tipo = 'animatore' and f.sede = sd
              -- presente quel giorno in quella fascia oraria
              and exists (select 1 from public.presenze pr
                          where pr.profilo_id = p.id and pr.giorno = g and pr.fascia_oraria_id = fo.id)
              -- non già in un altro turno nella stessa fascia oraria
              and not exists (select 1 from public.turni t
                              where t.profilo_id = p.id and t.giorno = g and t.fascia_oraria_id = fo.id)
              -- non deve spiegare un gioco approvato in quegli orari
              and not exists (
                select 1 from public.giochi gi join public.slot_giochi s on s.id = gi.slot_id
                where gi.spiegatore_id = p.id and gi.stato = 'approvato' and s.giorno = g
                  and fo.ora_inizio is not null and fo.ora_fine is not null
                  and coalesce(gi.ora_inizio, s.ora_inizio) < fo.ora_fine
                  and fo.ora_inizio < coalesce(gi.ora_fine, s.ora_fine))
              -- non è in un laboratorio quel giorno in quegli orari
              and not exists (
                select 1 from public.laboratori_animatori la join public.laboratori l on l.id = la.laboratorio_id
                where la.profilo_id = p.id and l.attivo
                  and extract(isodow from g)::smallint = any(l.giorni)
                  and fo.ora_inizio is not null and fo.ora_fine is not null
                  and coalesce(l.ora_inizio, '00:00'::time) < fo.ora_fine
                  and fo.ora_inizio < coalesce(l.ora_fine, '23:59'::time))
            order by
              (select count(*) from public.turni t where t.profilo_id = p.id and t.servizio_id = sv.id),
              (select count(*) from public.turni t where t.profilo_id = p.id),
              random()
            limit 1;

            if scelto is null then
              n_scop := n_scop + mancano;
              exit;
            end if;
            insert into public.turni (giorno, sede, servizio_id, fascia_oraria_id, profilo_id, automatico)
              values (g, sd, sv.id, fo.id, scelto, true);
            n_ass := n_ass + 1;
            mancano := mancano - 1;
          end loop;
        end loop;
      end loop;
    end loop;
  end loop;

  return query select n_ass, n_scop;
end $$;
revoke execute on function public.assegna_turni_casuali(date, date) from public, anon;
grant execute on function public.assegna_turni_casuali(date, date) to authenticated;
