# Como o sistema funciona, em desenhos

Quem usa, por onde cada pedido passa e onde cada dado fica guardado. O GitHub mostra os diagramas desta página já desenhados.

1. [Visão geral](#1-visão-geral)
2. [Os três usuários](#2-os-três-usuários)
3. [Gerar uma cotação, passo a passo](#3-gerar-uma-cotação-passo-a-passo)
4. [As etapas do funil](#4-as-etapas-do-funil)
5. [O banco de dados](#5-o-banco-de-dados)
6. [As camadas do código](#6-as-camadas-do-código)
7. [O que protege cada porta](#7-o-que-protege-cada-porta)

## 1. Visão geral

Tela e servidor ficam no mesmo projeto Next.js, publicado na Vercel. O navegador nunca fala com o banco: todo pedido passa pelo servidor.

```mermaid
flowchart TB
  adm(["Administrador"]):::pessoa
  ven(["Vendedor"]):::pessoa
  cli(["Cliente, dono do carro"]):::pessoa

  subgraph vercel["Vercel: projeto Next.js"]
    direction TB
    subgraph front["Front: o que abre no navegador"]
      direction LR
      painel["Painel<br/>/painel"]:::tela
      proposta["Proposta pública<br/>/p/código"]:::tela
    end
    subgraph back["Back: o que roda no servidor"]
      direction LR
      porteiro["Porteiro<br/>bloqueio por IP e sessão"]:::servidor
      acoes["Páginas e Server Actions<br/>ler, cotar, salvar, mover"]:::servidor
      api["API<br/>/api/fipe e /api/propostas"]:::servidor
      motor["Motor de cálculo<br/>regras R1 a R25"]:::motor
    end
  end

  subgraph supabase["Supabase"]
    direction LR
    login["Login<br/>contas e sessões"]:::banco
    banco[("Banco Postgres<br/>regras de acesso por linha")]:::banco
  end

  fipe["Tabela FIPE<br/>API pública"]:::fora

  adm --> painel
  ven --> painel
  cli --> proposta
  painel --> porteiro
  proposta --> porteiro
  porteiro --> acoes
  porteiro --> api
  acoes --> motor
  acoes --> login
  acoes --> banco
  api --> fipe
  api --> banco

  classDef pessoa fill:#FF9F2E,stroke:#B86A0C,color:#161929
  classDef tela fill:#E8EBFF,stroke:#4453E6,color:#161929
  classDef servidor fill:#4453E6,stroke:#2F3A9E,color:#FFFFFF
  classDef motor fill:#161929,stroke:#FF9F2E,color:#FFFFFF
  classDef banco fill:#D8F0E2,stroke:#1F7A4D,color:#161929
  classDef fora fill:#F4F3EE,stroke:#8F919B,color:#161929
```

## 2. Os três usuários

| | Administrador | Vendedor | Cliente |
| --- | :---: | :---: | :---: |
| Entra com senha | Sim | Sim | Não, só abre o link |
| Vê negociações | De toda a equipe | Só as dele | Nenhuma |
| Cota e envia proposta | Sim | Sim | Não |
| Escolhe a base de vendas da cotação | Sim | Não, usa a dele | Não |
| Muda preços, planos e usuários | Sim | Não | Não |
| Vê a proposta | Sim | Só as dele | Só a que recebeu |

### Cenário 1: o administrador prepara a operação

Ele define o que pode ser vendido, por quanto e por quem.

```mermaid
flowchart LR
  a(["Administrador"]):::pessoa --> b["Entra com<br/>e-mail e senha"]:::passo
  b --> c{"O que precisa<br/>mudar?"}:::escolha
  c -->|Preço| d["Cria a nova tabela<br/>a partir da atual"]:::passo
  c -->|Produto| e["Ajusta planos, serviços<br/>e adicionais"]:::passo
  c -->|Região| f["Ajusta regionais<br/>e bases"]:::passo
  c -->|Equipe| g["Cria o usuário ou<br/>tira o acesso"]:::passo
  d --> h["Abre a Conferência:<br/>10 casos refeitos na hora"]:::passo
  e --> h
  f --> h
  h --> i(["Vale na próxima cotação.<br/>As já geradas não mudam"]):::fim
  g --> j(["Vale na hora"]):::fim

  classDef pessoa fill:#FF9F2E,stroke:#B86A0C,color:#161929
  classDef passo fill:#E8EBFF,stroke:#4453E6,color:#161929
  classDef escolha fill:#FFFFFF,stroke:#4453E6,color:#161929
  classDef fim fill:#D8F0E2,stroke:#1F7A4D,color:#161929
```

### Cenário 2: o vendedor faz a venda

Ele vai do primeiro contato à proposta enviada, sem calcular nada.

```mermaid
flowchart TB
  a(["Vendedor"]):::pessoa --> b["Cadastra o cliente<br/>e o veículo"]:::passo
  b --> c["O valor vem da FIPE<br/>ou é digitado à mão"]:::passo
  c --> d{"O veículo<br/>tem cobertura?"}:::escolha
  d -->|Não| e["Vê o motivo e grava<br/>uma cotação sem planos"]:::atencao
  d -->|Sim| f["Compara os planos<br/>lado a lado"]:::passo
  f --> g["Ajusta plano, adicionais,<br/>cupom e adesão"]:::passo
  g --> h["Gera a cotação:<br/>ganha número e vale 7 dias"]:::passo
  h --> i["Envia o link<br/>pelo WhatsApp"]:::passo
  i --> j{"O cliente<br/>aceitou?"}:::escolha
  j -->|Sim| k(["Move para Venda"]):::fim
  j -->|Não| l(["Move para Perdida<br/>e conta o motivo"]):::atencao

  classDef pessoa fill:#FF9F2E,stroke:#B86A0C,color:#161929
  classDef passo fill:#E8EBFF,stroke:#4453E6,color:#161929
  classDef escolha fill:#FFFFFF,stroke:#4453E6,color:#161929
  classDef atencao fill:#FFE9CF,stroke:#B86A0C,color:#161929
  classDef fim fill:#D8F0E2,stroke:#1F7A4D,color:#161929
```

### Cenário 3: o cliente recebe a proposta

Ele não tem conta, senha nem aplicativo. Recebe um link e decide.

```mermaid
flowchart LR
  a(["Cliente, dono do carro"]):::pessoa --> b["Recebe o link<br/>no WhatsApp"]:::passo
  b --> c["Abre a proposta<br/>no celular, sem login"]:::passo
  c --> d["Vê planos, mensalidade, adesão,<br/>participação e validade"]:::passo
  c -.->|"O histórico avisa<br/>que ele abriu"| v(["Vendedor"]):::outro
  d --> e{"Ainda está<br/>na validade?"}:::escolha
  e -->|Sim| f(["Fala com o vendedor<br/>e escolhe o plano"]):::fim
  e -->|Não| g(["Pede uma<br/>proposta nova"]):::atencao
  d --> h(["Salva em PDF<br/>ou imprime"]):::fim

  classDef pessoa fill:#FF9F2E,stroke:#B86A0C,color:#161929
  classDef outro fill:#F4F3EE,stroke:#8F919B,color:#161929
  classDef passo fill:#E8EBFF,stroke:#4453E6,color:#161929
  classDef escolha fill:#FFFFFF,stroke:#4453E6,color:#161929
  classDef atencao fill:#FFE9CF,stroke:#B86A0C,color:#161929
  classDef fim fill:#D8F0E2,stroke:#1F7A4D,color:#161929
```

A proposta não mostra telefone, e-mail nem placa do cliente, porque o link pode circular.

## 3. Gerar uma cotação, passo a passo

A tela manda só as escolhas. O preço nasce no servidor e é calculado de novo antes de gravar.

```mermaid
sequenceDiagram
  autonumber
  actor V as Vendedor
  participant T as Tela
  participant S as Servidor
  participant M as Motor
  participant B as Banco
  actor C as Cliente

  V->>T: Escolhe plano, adicionais e cupom
  T->>S: Envia as escolhas, sem preço
  S->>B: Confere a sessão e lê tabelas e negociação
  S->>M: Pede o cálculo
  M-->>S: Planos e valores em centavos
  S-->>T: Mostra os preços

  V->>T: Gerar cotação
  T->>S: Envia as escolhas e o resumo dos preços que viu
  S->>B: Lê as tabelas de novo
  S->>M: Calcula de novo
  alt O preço mudou com a tela aberta
    S-->>T: Avisa e mostra o preço novo, sem gravar
  else O preço é o mesmo
    S->>B: Grava o retrato, com número e código do link
    B-->>S: Cotação gravada, que ninguém altera
    S-->>T: Mostra a cotação e o botão de enviar
  end

  V->>C: Envia o link pelo WhatsApp
  C->>S: Abre a proposta
  S->>B: Lê só o retrato daquele link
  S-->>C: Proposta com a marca Pantrex
  S->>B: Registra que a proposta foi aberta
```

## 4. As etapas do funil

Duas passagens acontecem sozinhas. As outras, o vendedor faz arrastando o cartão ou pelo botão Mover, para qualquer etapa.

```mermaid
stateDiagram-v2
  direction LR
  state "Novo lead" as lead
  state "Cotação" as cotacao
  state "Em negociação" as negociacao
  state "Venda" as venda
  state "Perdida" as perdida

  [*] --> lead: cadastrou o cliente
  lead --> cotacao: gerou a cotação (sozinho)
  cotacao --> negociacao: enviou a proposta (sozinho)
  negociacao --> venda: fechou
  negociacao --> perdida: perdeu, com o motivo
```

## 5. O banco de dados

São 20 tabelas em dois grupos. Os desenhos mostram só os campos que explicam cada tabela. A estrutura completa está em [supabase/migrations](../supabase/migrations).

### A venda

```mermaid
erDiagram
  bases ||--o{ perfis : "onde trabalha"
  perfis ||--o{ negociacoes : "atende"
  negociacoes ||--o{ cotacoes : "recebe"
  negociacoes ||--o{ negociacao_eventos : "tem histórico"
  cotacoes |o--o{ negociacao_eventos : "aparece em"
  perfis ||--o{ cotacoes : "gera"

  perfis {
    uuid id PK "o mesmo da conta de login"
    text nome
    text papel "admin ou vendedor"
    text base_id FK
    boolean ativo "sem acesso quando falso"
  }
  negociacoes {
    uuid id PK
    uuid vendedor_id FK
    text etapa "etapa do funil"
    text motivo_perda "obrigatório na perda"
    text cliente_nome
    text cliente_celular
    text marca
    text modelo
    bigint valor_fipe_centavos
    text uf "onde circula"
  }
  cotacoes {
    uuid id PK
    bigint numero "sequencial"
    text token "código do link público"
    uuid negociacao_id FK
    uuid criado_por FK
    text status "ok ou fora_da_tabela"
    date valida_ate "data + 7 dias"
    jsonb retrato "cópia completa, nunca muda"
  }
  negociacao_eventos {
    bigint id PK
    uuid negociacao_id FK
    uuid cotacao_id FK
    text tipo "criada, envio, visualização"
    timestamptz criado_em
  }
```

### A configuração

```mermaid
erDiagram
  regionais ||--o{ regional_ufs : "reúne estados"
  regionais ||--o{ base_regionais : "é atendida por"
  bases ||--o{ base_regionais : "atende"
  regionais ||--o{ tabelas_preco : "tem, por vigência"
  tabelas_preco ||--o{ faixas : "divide por valor FIPE"
  categorias ||--o{ faixas : "separa"
  categorias ||--o{ veiculo_marcas : "classifica"
  faixas ||--o{ faixa_mensalidades : "tem preço por plano"
  planos ||--o{ faixa_mensalidades : "custa"
  planos ||--o{ plano_regionais : "é vendido em"
  regionais ||--o{ plano_regionais : "oferece"
  plano_regionais ||--o{ plano_servicos : "inclui"
  servicos ||--o{ plano_servicos : "compõe"
  plano_regionais ||--o{ plano_adicionais : "permite"
  adicionais ||--o{ plano_adicionais : "soma"
  adicionais ||--o{ adicional_conflitos : "não vai junto com"

  tabelas_preco {
    text id PK
    text regional_id FK
    date vigente_de
    date vigente_ate "vazio: sem fim"
    bigint adesao_padrao_centavos
    text lista_de_veiculos
  }
  faixas {
    bigint id PK
    text tabela_id FK
    text categoria_id FK
    bigint fipe_de_centavos
    bigint fipe_ate_centavos
    bigint participacao_centavos "fixa"
    int participacao_bps "ou percentual da FIPE"
  }
  faixa_mensalidades {
    bigint faixa_id PK
    text plano_id PK
    bigint mensalidade_centavos
  }
  veiculo_marcas {
    bigint id PK
    text lista
    text categoria_id FK
    text marca
    int ano_minimo
    text_array versoes "nome exato"
    text_array familias "começo do nome"
  }
  plano_servicos {
    text plano_id PK
    text regional_id PK
    text servico_id PK
    text detalhe
  }
```

Dinheiro é sempre número inteiro, em centavos.

## 6. As camadas do código

Cada camada só conhece as que estão no sentido da seta. O cálculo não sabe que existe tela nem banco, e por isso é testado sozinho.

```mermaid
flowchart TB
  app["<b>src/app</b><br/>páginas, formulários, Server Actions e API"]:::app
  comp["<b>src/components</b><br/>botões, campos, menu"]:::tela
  apl["<b>src/application</b><br/>casos de uso: cotar, gerar, conferir"]:::uso
  inf["<b>src/infrastructure</b><br/>Supabase e FIPE"]:::fora
  dom["<b>src/domain</b><br/>motor de cálculo e regras de negócio"]:::motor

  app --> comp
  app --> apl
  app --> inf
  inf --> apl
  apl --> dom
  comp --> dom
  inf --> dom

  classDef app fill:#4453E6,stroke:#2F3A9E,color:#FFFFFF
  classDef tela fill:#E8EBFF,stroke:#4453E6,color:#161929
  classDef uso fill:#E8EBFF,stroke:#4453E6,color:#161929
  classDef fora fill:#D8F0E2,stroke:#1F7A4D,color:#161929
  classDef motor fill:#161929,stroke:#FF9F2E,color:#FFFFFF
```

## 7. O que protege cada porta

O pedido passa por três conferências. Se uma falhar, a seguinte ainda barra.

```mermaid
flowchart LR
  p(["Pedido"]):::pessoa --> a{"1. Porteiro<br/>IP liberado e<br/>entrou no sistema?"}:::escolha
  a -->|Não| x["Bloqueio ou<br/>tela de entrar"]:::nao
  a -->|Sim| b{"2. Servidor<br/>sessão vale e o<br/>papel permite?"}:::escolha
  b -->|Não| x
  b -->|Sim| c{"3. Banco<br/>esta linha é<br/>desta pessoa?"}:::escolha
  c -->|Não| y["Nada volta"]:::nao
  c -->|Sim| d(["Dados"]):::fim

  classDef pessoa fill:#FF9F2E,stroke:#B86A0C,color:#161929
  classDef escolha fill:#E8EBFF,stroke:#4453E6,color:#161929
  classDef nao fill:#FBE3DF,stroke:#B3261E,color:#161929
  classDef fim fill:#D8F0E2,stroke:#1F7A4D,color:#161929
```

| Situação | O que acontece |
| --- | --- |
| Alguém sem login tenta abrir o painel | Vai para a tela de entrar |
| Um vendedor tenta abrir a Configuração | Volta ao Início, com um aviso |
| Um vendedor tenta ver a negociação de outro | O banco não devolve nada |
| A conta entra em outro aparelho | O primeiro cai na hora |
| Alguém tenta mudar uma cotação gerada | O banco recusa, até com a chave do servidor |
| O cliente abre o link da proposta | O servidor lê só aquela cotação, pelo código do link |

A proposta é a única porta sem login. O código do link é sorteado e não dá para adivinhar pelo número da cotação.
