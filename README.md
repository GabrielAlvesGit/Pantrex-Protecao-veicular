# Pantrex

Motor de cotações de proteção veicular: o vendedor cadastra o cliente e o veículo, vê os planos com o preço da tabela, gera a cotação e envia a proposta por link.

Construído com Next.js, TypeScript e Supabase, em parceria com o Claude Code.

> Em construção. Pronto até aqui: estrutura, marca, configuração dos serviços e os dados de origem.

## Pastas

| Pasta | O que tem |
| --- | --- |
| `front/` | Telas em Next.js (App Router) |
| `back/` | Regras, acesso ao banco, configuração do Supabase e os dados de origem (`back/dados`) |

O front usa o back como pacote (npm workspaces). É um deploy só, e a chave secreta do banco fica no servidor.

## Como rodar

Precisa de Node.js 22 ou mais novo e de um projeto no [Supabase](https://supabase.com).

```bash
npm install
cp .env.example front/.env.local   # preencha com os dados do seu projeto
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
