-- Iscrizione: domanda facoltativa sullo strumento musicale suonato
alter table public.anagrafiche
  add column strumento text check (length(strumento) <= 200);
