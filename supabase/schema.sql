-- Propostas de negociação ("Minha negociação") do site Edinho Motors.
-- Rode no SQL Editor do Supabase.

create extension if not exists pgcrypto;

create table if not exists public.propostas (
  id                  uuid primary key default gen_random_uuid(),
  created_at          timestamptz not null default now(),
  nome                text not null check (char_length(nome) between 2 and 120),
  telefone            text not null check (char_length(telefone) between 8 and 30),

  -- veículo do estoque que o cliente quer (pode ser nulo: "só quero vender o meu")
  veiculo_slug        text check (veiculo_slug is null or char_length(veiculo_slug) <= 120),
  veiculo_titulo      text check (veiculo_titulo is null or char_length(veiculo_titulo) <= 160),
  veiculo_preco       integer check (veiculo_preco is null or veiculo_preco between 0 and 50000000),

  -- usado na troca: { tipo, marca, modelo, ano, km, cor, condicoes[], financiado,
  --                   saldo_devedor, valor_esperado, fipe{codigo, valor, referencia} }
  troca               jsonb check (troca is null or (jsonb_typeof(troca) = 'object' and pg_column_size(troca) <= 8000)),

  forma_pagamento     text check (forma_pagamento is null or forma_pagamento in ('a_vista', 'financiamento', 'troca_a_vista', 'troca_financiamento', 'troca_volta_cliente')),
  entrada             integer check (entrada is null or entrada between 0 and 50000000),
  parcelas_desejadas  smallint check (parcelas_desejadas is null or parcelas_desejadas between 1 and 120),

  -- volta estimada no site (positiva = cliente paga; negativa = cliente recebe)
  volta_min           integer check (volta_min is null or volta_min between -50000000 and 50000000),
  volta_max           integer check (volta_max is null or volta_max between -50000000 and 50000000),

  origem              text not null default 'site' check (char_length(origem) <= 120),
  status              text not null default 'novo'
                      check (status in ('novo', 'avaliando', 'proposta_enviada', 'negociando', 'fechado', 'perdido')),
  observacoes         text  -- uso interno da equipe
);

create index if not exists propostas_created_at_idx on public.propostas (created_at desc);
create index if not exists propostas_status_idx on public.propostas (status);

-- RLS: o público (chave publishable/anon) só pode INSERIR, sempre com status 'novo'.
-- Sem políticas de SELECT/UPDATE/DELETE, ninguém de fora lê ou altera as propostas;
-- a equipe acompanha pelo painel do Supabase (Table Editor), mudando o status.
alter table public.propostas enable row level security;

drop policy if exists "Insert público de propostas" on public.propostas;
create policy "Insert público de propostas"
  on public.propostas
  for insert
  to anon, authenticated
  with check (status = 'novo');

revoke all on public.propostas from anon, authenticated;
grant insert (
  nome, telefone, veiculo_slug, veiculo_titulo, veiculo_preco, troca,
  forma_pagamento, entrada, parcelas_desejadas, volta_min, volta_max, origem
) on public.propostas to anon, authenticated;
