-- Recensioni di Caponio Events — schema per Supabase (piano gratuito).
-- Da eseguire una sola volta: Supabase → SQL Editor → incolla e premi Run.

create table if not exists public.recensioni (
    id         uuid primary key default gen_random_uuid(),
    nome       text not null check (char_length(nome) between 2 and 60),
    cognome    text not null check (char_length(cognome) between 2 and 60),
    stelle     smallint not null check (stelle between 1 and 5),
    testo      text not null check (char_length(testo) between 3 and 1200),
    foto       text[] not null default '{}',
    approvata  boolean not null default true,
    creato_at  timestamptz not null default now()
);

create index if not exists recensioni_creato_at on public.recensioni (creato_at desc);

alter table public.recensioni enable row level security;

-- Permessi di tabella per il ruolo anonimo: le policy RLS da sole non bastano,
-- senza questi GRANT il sito riceve "permission denied for table recensioni".
grant usage on schema public to anon;
grant select, insert on public.recensioni to anon;

-- Il sito può leggere solo le recensioni approvate.
drop policy if exists "recensioni leggibili" on public.recensioni;
create policy "recensioni leggibili" on public.recensioni
    for select to anon
    using (approvata);

-- Le recensioni inviate dal sito sono subito visibili: nascono approvate.
-- Resta possibile nasconderne una mettendo approvata = false dal Table Editor.
drop policy if exists "invio recensioni" on public.recensioni;
create policy "invio recensioni" on public.recensioni
    for insert to anon
    with check (true);

-- Bucket pubblico per le foto allegate alle recensioni.
insert into storage.buckets (id, name, public)
values ('recensioni', 'recensioni', true)
on conflict (id) do nothing;

drop policy if exists "foto recensioni caricamento" on storage.objects;
create policy "foto recensioni caricamento" on storage.objects
    for insert to anon
    with check (bucket_id = 'recensioni');

drop policy if exists "foto recensioni lettura" on storage.objects;
create policy "foto recensioni lettura" on storage.objects
    for select
    using (bucket_id = 'recensioni');
