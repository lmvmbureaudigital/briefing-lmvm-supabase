-- =====================================================================
-- Rode este arquivo inteiro no Supabase: SQL Editor > New query > Run
-- =====================================================================

-- 1) Tabela que guarda os briefings -------------------------------------
create table if not exists public.briefings (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  status      text not null default 'novo',   -- você muda para "em análise", "concluído"... no painel
  empresa     text not null check (char_length(empresa)     between 1 and 200),
  responsavel text not null check (char_length(responsavel) between 1 and 200),
  email       text not null check (char_length(email)       between 3 and 200),
  telefone    text not null check (char_length(telefone)    between 8 and 40),
  dados       jsonb not null check (pg_column_size(dados) < 100000)  -- respostas completas
);

-- 2) Segurança: o site só consegue INSERIR, nunca ler ou apagar -----------
alter table public.briefings enable row level security;
revoke all on public.briefings from anon, authenticated;
grant insert (empresa, responsavel, email, telefone, dados) on public.briefings to anon;

drop policy if exists "site pode enviar briefing" on public.briefings;
create policy "site pode enviar briefing"
  on public.briefings for insert to anon
  with check (true);

-- 3) Tabelinha para manter o projeto "acordado" (plano gratuito pausa por inatividade)
create table if not exists public.keepalive (id int primary key);
insert into public.keepalive (id) values (1) on conflict do nothing;

alter table public.keepalive enable row level security;
revoke all on public.keepalive from anon, authenticated;
grant select on public.keepalive to anon;

drop policy if exists "ping publico" on public.keepalive;
create policy "ping publico"
  on public.keepalive for select to anon
  using (true);
