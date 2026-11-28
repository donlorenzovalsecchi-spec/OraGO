-- Verifiche: una volta inviata, la risposta non si modifica più (richiesta del coordinatore).
-- Resta l'inserimento finché il questionario è aperto; il coordinatore può ancora cancellare.
drop policy if exists "risposte: modifica" on public.risposte;
revoke update on public.risposte from authenticated;
