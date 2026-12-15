# Pantrex

Motor de cotações de proteção veicular: o vendedor cadastra o cliente e o veículo, vê os planos com o preço da tabela, gera a cotação e envia a proposta por link.

**Versão publicada:** [pantrex.vercel.app](https://pantrex.vercel.app)

Construído com Next.js, TypeScript e Supabase, em parceria com o Claude Code.

> Em construção. Pronto até aqui: estrutura, marca, configuração dos serviços e os dados de origem.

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

```bash
npm install
cp .env.example .env.local        # preencha com os dados do seu projeto
npm run conexao                    # confere se o banco responde
npm run dev                        # http://localhost:3000
```

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Sobe o sistema na máquina |
| `npm test` | Roda os testes |
| `npm run verificar` | Testes, tipos, lint e build |
| `npm run conexao` | Testa o acesso ao Supabase |
