# Pantrex

Motor de cotações de proteção veicular: o vendedor cadastra o cliente e o veículo, vê os planos com o preço da tabela, gera a cotação e envia a proposta por link.

**Versão publicada:** [pantrex.vercel.app](https://pantrex.vercel.app)

![Comparação dos planos na tela de cotação](docs/imagens/2-planos.png)

| Documento | Para quê |
| --- | --- |
| [Como fazer uma cotação](docs/manual-como-cotar.md) | O passo a passo do vendedor, com imagens. Também em [PDF](docs/manual-como-cotar.pdf) |
| [Observações da entrega](docs/observacoes.md) | Decisões, o que ficou de fora e como conferir os casos |
| [Requisitos](docs/requisitos.md) | O que o sistema faz e como cada item foi provado |
| [Checklist do teste](docs/checklist-do-teste.md) | Cada ponto que o teste pede, o que está provado e o que falta |
| [Playbook](data/playbook.md) | As regras do cálculo |

Construído com Next.js, TypeScript e Supabase, em parceria com o Claude Code.

## Pastas

| Pasta | O que tem |
| --- | --- |
| `src/app/` | Rotas, telas e Server Actions (App Router) |
| `src/components/` | Componentes de tela |
| `src/application/` | Casos de uso: cotar, gerar cotação, mover no funil |
| `src/domain/` | Regras de negócio e cálculo, em TypeScript puro |
| `src/infrastructure/` | Supabase e FIPE |
| `supabase/` | Configuração e migrations do banco |
| `data/` | Dados de origem e as regras do cálculo |
| `tests/` | Testes |

As dependências apontam para dentro: `app → application → domain`. O domínio não conhece tela nem banco, e o lint recusa a importação que quebrar essa ordem.

## Como rodar

Precisa de Node.js 22 ou mais novo e de um projeto no [Supabase](https://supabase.com).

1. Instale e preencha as chaves do seu projeto. O `.env.example` explica cada uma.

   ```bash
   npm install
   cp .env.example .env.local
   npm run conexao                     # confere se o banco responde
   ```

2. Crie as tabelas, carregue os preços e crie os usuários de teste.

   ```bash
   npx supabase link --project-ref SEU_PROJETO
   npx supabase db push
   npm run carga
   npm run usuarios                    # as senhas sorteadas ficam num arquivo local, fora do Git
   ```

3. Suba o sistema em http://localhost:3000.

   ```bash
   npm run dev
   ```

No Supabase, desligue o cadastro público em **Authentication › Sign In**: quem cria usuário é o administrador, dentro do sistema.

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Sobe o sistema na máquina |
| `npm test` | Roda os testes, inclusive os 10 casos ao centavo |
| `npm run verificar` | Testes, tipos, lint e build |
| `npm run conexao` | Testa o acesso ao Supabase |
| `npm run carga` | Devolve preços e planos aos valores do `data/dados.json` |
| `npm run usuarios` | Cria um administrador e dois vendedores de teste |

## Segurança

- O banco confere cada acesso (RLS): o vendedor só lê e altera as próprias negociações, e só o administrador muda a Configuração.
- A chave secreta existe só no servidor. O navegador recebe apenas a chave pública.
- O banco recusa qualquer alteração numa cotação gerada.

### Sessão e bloqueio

Três regras que o Gabriel decidiu para este projeto, além do que o teste pedia:

| Regra | Como funciona | Onde está |
| --- | --- | --- |
| **O login vale 3 dias** | Passado o prazo, o banco para de responder àquela sessão, e a pessoa entra de novo com um token novo | `privado.papel()`, no banco |
| **Uma conta, um login por vez** | Entrar em outro aparelho derruba o anterior na hora. Quem caiu vê o motivo na tela de entrar | `privado.papel()` e `src/app/entrar/acoes.ts` |
| **Bloqueio por IP** | Mais de 600 pedidos em 1 minuto bloqueiam o IP por 5 minutos. Depois de 9 senhas erradas em 15 minutos, ele espera 15 | `src/proxy.ts` e `src/infrastructure/supabase/bloqueio.ts` |

O limite de pedidos é folgado porque uma equipe de vendas inteira costuma sair pelo mesmo IP. Os IPs contados são apagados depois de um dia.

## Layout

![Página inicial da Pantrex](docs/imagens/layout.png)

## Vídeos

Cada vídeo tem cerca de 2 minutos, com voz e legenda. Clique na imagem para assistir.

### Vídeo para o vendedor

Ensina quem vende a usar o sistema: entrar, cadastrar o cliente e o veículo, comparar os planos, dar desconto, gerar a cotação, enviar a proposta pelo WhatsApp e acompanhar no funil.

[![Assistir ao vídeo do vendedor](docs/imagens/video-vendedor.jpg)](https://pantrex.vercel.app/videos/vendedor.mp4)

### Vídeo para o administrador

Ensina o administrador a cuidar do sistema: ver as negociações da equipe, mudar os preços, montar os planos, criar e tirar acessos e conferir o cálculo.

[![Assistir ao vídeo do administrador](docs/imagens/video-administrador.jpg)](https://pantrex.vercel.app/videos/administrador.mp4)
