-- Giochi rapidi: le aggiunte degli animatori valgono anche per i nuovi giochi.
-- indovinelli: testo = domanda, simile = soluzione · verofalso: categoria «Vero»/«Falso», simile = spiegazione
-- canzoni, disegno, storia, imitare: categoria del mazzo · catena: categorie per «Stessa categoria» · ncc: categorie

alter table public.contenuti_giochi drop constraint contenuti_giochi_gioco_check;
alter table public.contenuti_giochi add constraint contenuti_giochi_gioco_check check (gioco in (
  'psicologo', 'mimo', 'vietate', 'infiltrato', 'venti', 'orchestra',
  'indovinelli', 'verofalso', 'canzoni', 'disegno', 'storia', 'catena', 'ncc', 'imitare'));

-- Testi più lunghi per indovinelli, affermazioni e spiegazioni
alter table public.contenuti_giochi drop constraint contenuti_giochi_testo_check;
alter table public.contenuti_giochi add constraint contenuti_giochi_testo_check check (length(btrim(testo)) between 2 and 300);
alter table public.contenuti_giochi drop constraint contenuti_giochi_simile_check;
alter table public.contenuti_giochi add constraint contenuti_giochi_simile_check check (length(btrim(simile)) between 1 and 200);

alter table public.contenuti_giochi add constraint contenuti_giochi_indovinelli_check check (gioco <> 'indovinelli' or simile is not null);
alter table public.contenuti_giochi add constraint contenuti_giochi_verofalso_check check (gioco <> 'verofalso' or categoria in ('Vero', 'Falso'));
