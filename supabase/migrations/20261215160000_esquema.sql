-- Dinheiro em centavos (bigint). Datas de vigência e validade em date.

create table public.regionais (
  id text primary key check (id ~ '^[a-z0-9_-]+$'),
  nome text not null check (btrim(nome) <> '')
);

-- A chave é o estado: cada um pertence a uma regional só (R1)
create table public.regional_ufs (
  uf text primary key check (uf ~ '^[A-Z]{2}$'),
  regional_id text not null references public.regionais on delete cascade
);
create index on public.regional_ufs (regional_id);

create table public.bases (
  id text primary key check (id ~ '^[a-z0-9_-]+$'),
  nome text not null check (btrim(nome) <> ''),
  publico text not null default 'interno' check (publico in ('interno', 'externo'))
);

create table public.base_regionais (
  base_id text not null references public.bases on delete cascade,
  regional_id text not null references public.regionais on delete restrict,
  primary key (base_id, regional_id)
);
create index on public.base_regionais (regional_id);

create table public.categorias (
  id text primary key,
  nome text not null,
  tipo_veiculo text not null check (tipo_veiculo in ('carro', 'moto', 'caminhao')),
  desempate int not null
);

create table public.servicos (
  id text primary key check (id ~ '^[a-z0-9_-]+$'),
  nome text not null check (btrim(nome) <> ''),
  tipo text not null check (tipo in ('assistencia', 'beneficio')),
  descricao text
);

create table public.adicionais (
  id text primary key check (id ~ '^[a-z0-9_-]+$'),
  nome text not null check (btrim(nome) <> ''),
  preco_centavos bigint not null check (preco_centavos >= 0)
);

create table public.adicional_conflitos (
  adicional_id text not null references public.adicionais on delete cascade,
  conflita_com text not null references public.adicionais on delete cascade,
  primary key (adicional_id, conflita_com),
  check (adicional_id <> conflita_com)
);
create index on public.adicional_conflitos (conflita_com);

create table public.planos (
  id text primary key check (id ~ '^[a-z0-9_-]+$'),
  nome text not null check (btrim(nome) <> ''),
  descricao text not null default '',
  tipo_veiculo text not null check (tipo_veiculo in ('carro', 'moto', 'caminhao')),
  ordem int not null
);

create table public.plano_regionais (
  plano_id text not null references public.planos on delete cascade,
  regional_id text not null references public.regionais on delete cascade,
  primary key (plano_id, regional_id)
);
create index on public.plano_regionais (regional_id);

create table public.plano_servicos (
  plano_id text not null,
  regional_id text not null,
  servico_id text not null references public.servicos on delete restrict,
  detalhe text,
  ordem int not null,
  primary key (plano_id, regional_id, servico_id),
  foreign key (plano_id, regional_id) references public.plano_regionais on delete cascade
);
create index on public.plano_servicos (servico_id);

create table public.plano_adicionais (
  plano_id text not null,
  regional_id text not null,
  adicional_id text not null references public.adicionais on delete restrict,
  preco_centavos bigint not null check (preco_centavos >= 0),
  ordem int not null,
  primary key (plano_id, regional_id, adicional_id),
  foreign key (plano_id, regional_id) references public.plano_regionais on delete cascade
);
create index on public.plano_adicionais (adicional_id);

-- Lista importada: uma linha por marca e categoria, com os nomes em vetor
create table public.veiculo_marcas (
  id bigint generated always as identity primary key,
  lista text not null,
  categoria_id text not null references public.categorias,
  marca text not null,
  marca_normalizada text not null,
  ano_minimo int,
  familias text[] not null default '{}',
  versoes text[] not null default '{}',
  unique (lista, categoria_id, marca)
);
create index on public.veiculo_marcas (marca_normalizada);
create index on public.veiculo_marcas (categoria_id);

create table public.tabelas_preco (
  id text primary key check (id ~ '^[a-z0-9_-]+$'),
  regional_id text not null references public.regionais on delete restrict,
  nome text not null check (btrim(nome) <> ''),
  vigente_de date not null,
  vigente_ate date,
  adesao_padrao_centavos bigint not null check (adesao_padrao_centavos >= 0),
  lista_de_veiculos text not null,
  check (vigente_ate is null or vigente_ate >= vigente_de),
  unique (regional_id, vigente_de)
);

create table public.faixas (
  id bigint generated always as identity primary key,
  tabela_id text not null references public.tabelas_preco on delete cascade,
  categoria_id text not null references public.categorias,
  fipe_de_centavos bigint not null check (fipe_de_centavos >= 0),
  fipe_ate_centavos bigint not null,
  adesao_centavos bigint check (adesao_centavos >= 0),
  participacao_centavos bigint check (participacao_centavos >= 0),
  participacao_bps int check (participacao_bps between 0 and 10000),
  cobra_rastreador boolean not null default false,
  check (fipe_ate_centavos >= fipe_de_centavos),
  -- fixa ou percentual, nunca as duas (R15)
  check (num_nonnulls(participacao_centavos, participacao_bps) = 1),
  unique (tabela_id, categoria_id, fipe_de_centavos)
);
create index on public.faixas (categoria_id);

create table public.faixa_mensalidades (
  faixa_id bigint not null references public.faixas on delete cascade,
  plano_id text not null references public.planos on delete cascade,
  mensalidade_centavos bigint not null check (mensalidade_centavos >= 0),
  primary key (faixa_id, plano_id)
);
create index on public.faixa_mensalidades (plano_id);

-- ---------------------------------------------------------------- pessoas
create table public.perfis (
  id uuid primary key references auth.users on delete restrict,
  nome text not null check (btrim(nome) <> ''),
  email text not null,
  whatsapp text not null check (whatsapp ~ '^[0-9]{10,11}$'),
  papel text not null check (papel in ('admin', 'vendedor')),
  base_id text not null references public.bases on delete restrict,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
create index on public.perfis (base_id);

-- ------------------------------------------------------------ negociações
create table public.negociacoes (
  id uuid primary key default gen_random_uuid(),
  vendedor_id uuid not null default auth.uid() references public.perfis on delete restrict,
  etapa text not null default 'novo_lead'
    check (etapa in ('novo_lead', 'cotacao', 'em_negociacao', 'venda', 'perdida')),
  motivo_perda text,
  cliente_nome text not null check (char_length(btrim(cliente_nome)) between 2 and 120),
  cliente_celular text not null check (cliente_celular ~ '^[0-9]{10,11}$'),
  cliente_email text,
  placa text check (placa ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$'),
  tipo text not null check (tipo in ('carro', 'moto', 'caminhao')),
  marca text not null check (btrim(marca) <> ''),
  modelo text not null check (btrim(modelo) <> ''),
  ano_modelo int check (ano_modelo between 1900 and 2100),
  valor_fipe_centavos bigint not null check (valor_fipe_centavos >= 0),
  uf text not null check (uf ~ '^[A-Z]{2}$'),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  check ((etapa = 'perdida') = (motivo_perda is not null))
);
create index on public.negociacoes (vendedor_id, atualizado_em desc);
create index on public.negociacoes (etapa);

create table public.cotacoes (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity unique,
  token text not null unique check (char_length(token) >= 22),
  chave uuid not null unique, -- a mesma tela não grava duas vezes
  negociacao_id uuid not null references public.negociacoes on delete restrict,
  criado_por uuid not null references public.perfis on delete restrict,
  criado_em timestamptz not null default now(),
  status text not null check (status in ('ok', 'fora_da_tabela')),
  data date not null,
  valida_ate date,
  mensalidade_centavos bigint,
  retrato jsonb not null,
  check ((status = 'ok') = (valida_ate is not null))
);
create index on public.cotacoes (negociacao_id, numero desc);
create index on public.cotacoes (criado_por);

create table public.negociacao_eventos (
  id bigint generated always as identity primary key,
  negociacao_id uuid not null references public.negociacoes on delete cascade,
  cotacao_id uuid references public.cotacoes on delete restrict,
  tipo text not null check (tipo in ('criada', 'editada', 'cotacao', 'envio', 'etapa', 'visualizacao')),
  detalhe text,
  autor_id uuid references public.perfis on delete restrict,
  criado_em timestamptz not null default now()
);
create index on public.negociacao_eventos (negociacao_id, criado_em desc);
create index on public.negociacao_eventos (cotacao_id, tipo);
create index on public.negociacao_eventos (autor_id);
