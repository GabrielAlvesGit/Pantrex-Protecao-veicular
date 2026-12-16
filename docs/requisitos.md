# Requisitos do sistema

O que o sistema precisa ter, tirado do manual do teste e do [playbook](../data/playbook.md). Cada item só recebe o check depois de testado, e a linha **Prova** diz como. Conferido em 15/12/2026.

## Requisitos funcionais

### Acesso
- [x] **RF01** Login com e-mail e senha. Sem login, nenhuma tela interna abre.
  - Prova: pela tela, 8 rotas internas sem login vão para a entrada; as tabelas recusam leitura sem login (`tests/banco.test.ts`).
- [x] **RF02** Dois perfis: vendedor e administrador. A Configuração é só do administrador, na tela e no banco.
  - Prova: o vendedor é barrado em 9 endereços da Configuração, e o banco recusa a escrita dele.
- [x] **RF25** O login vale 3 dias, e entrar em outro aparelho derruba o anterior na hora, com o motivo na tela.
  - Prova: dois navegadores com a mesma conta: o segundo derruba o primeiro na hora. O prazo de 3 dias está na regra do banco e não foi esperado de verdade.
- [x] **RF26** O IP que faz pedidos demais ou erra a senha muitas vezes fica bloqueado por alguns minutos.
  - Prova: 600 pedidos passam e o seguinte recebe 429; de 25 senhas erradas enviadas juntas, só 9 chegaram a ser conferidas.

### Negociação
- [x] **RF03** Nova negociação com cliente (nome, celular, e-mail) e veículo (placa, tipo, marca, modelo, ano, valor FIPE e estado onde circula).
  - Prova: os 10 casos digitados na tela, do cliente à proposta.
- [x] **RF04** Busca na tabela FIPE, com opção de digitar tudo à mão.
  - Prova: carro, moto e caminhão na FIPE de verdade; com ela fora do ar de quatro jeitos, dá para cotar à mão.
- [x] **RF05** Planos disponíveis lado a lado, com mensalidade, adesão, participação e serviços.
  - Prova: valores, adesão, participação e quantidade de serviços iguais ao `dados.json`, caso a caso.
- [x] **RF06** Ajustes: escolher o plano, marcar adicionais, aplicar cupom de 5, 10 ou 15% e combinar a adesão.
  - Prova: pela tela: cupons de 5, 10 e 15%, adicional e adesão combinada, com a proposta igual à tela.
- [x] **RF07** Data da cotação e base de vendas podem ser trocadas.
  - Prova: caso P08, com data antiga, e troca de base pela tela.
- [x] **RF08** Veículo fora da tabela também grava, sem planos e com o motivo.
  - Prova: caminhão, modelo não coberto, ano mínimo e teto: grava, explica o motivo e não gera link.
- [x] **RF09** Cada erro de entrada explica o que fazer, sem apagar o que foi digitado.
  - Prova: celular, placa, ano, valor, e-mail e nome inválidos são recusados, e o que foi digitado fica.

### Cotação e proposta
- [x] **RF10** A cotação gerada ganha um número e não muda mais, nem se a tabela mudar.
  - Prova: mudar o preço do adicional não mudou a proposta já enviada; o banco recusa alterar ou apagar.
- [x] **RF11** Histórico de cotações, com busca e link da proposta.
  - Prova: busca por número, cliente e placa, com o link de cada proposta.
- [x] **RF12** Proposta em link público, sem login, com a marca, que abre bem no celular.
  - Prova: aberta sem login em outro navegador, no computador e em 390 px.
- [x] **RF13** Enviar pelo WhatsApp ou copiar o link.
  - Prova: o link leva ao número do cliente, com o preço, o endereço da proposta e a validade na mensagem. O envio de verdade não foi feito.

### Funil
- [x] **RF14** Etapas: Novo lead, Cotação, Em negociação, Venda e Perdida. O vendedor move entre elas.
  - Prova: arrastar, desistir com Esc, botão Mover e perda só com motivo; a etapa continua depois de recarregar.
- [x] **RF15** Gerar a cotação e enviar a proposta movem a negociação sozinhas.
  - Prova: gerar leva a Cotação, e enviar leva a Em negociação.
- [x] **RF16** Início com o resumo do dia: negociações abertas, propostas enviadas e vendas.
  - Prova: números do Início iguais à contagem do funil.

### Ajuda
- [x] **RF27** Tutorial que abre sozinho no primeiro login e dá para pular. Depois, cada tela tem o botão Tutorial, para ver só aquela tela ou tudo.
  - Prova: pela tela, como administrador e como vendedor, no computador e em 390 px. Depois de pular ou concluir, ele não abre mais sozinho.

### Configuração (só administrador)
- [x] **RF17** Regionais e os estados de cada uma.
  - Prova: criar, editar e excluir pela tela, tirando e devolvendo um estado.
- [x] **RF18** Bases e as regionais que cada base atende.
  - Prova: criar, trocar as regionais e excluir; base em uso não se apaga.
- [x] **RF19** Serviços.
  - Prova: criar, editar e excluir; nome repetido é recusado.
- [x] **RF20** Adicionais e preços.
  - Prova: mudar o preço muda a próxima cotação do vendedor.
- [x] **RF21** Planos: o que cada um inclui em cada regional e os adicionais que oferece.
  - Prova: plano novo criado na tela apareceu na cotação do vendedor.
- [x] **RF22** Tabelas de preços: vigência e valores de cada faixa.
  - Prova: tabela nova, com erros de vigência e de faixa barrados e 15 faixas preenchidas.
- [x] **RF23** Usuários.
  - Prova: criar, editar, desativar (cai na hora) e proteção para o administrador não tirar o próprio acesso.
- [x] **RF24** Conferência: roda os 10 casos e aceita outros casos, para quem avalia.
  - Prova: 10 de 10, e um caso colado com 1 centavo a mais é apontado.

## Regras de cálculo

Prova: `npm test`, com os 10 casos do teste e mais 20 conferidos por uma calculadora independente, em Python.

- [x] **R1 a R3** Regional e base
- [x] **R4** Tabela vigente na data
- [x] **R5 a R9** Categoria, versão, família, desempate e ano mínimo
- [x] **R10 e R11** Faixa e teto
- [x] **R12 e R13** Planos disponíveis
- [x] **R14 a R17** Adesão, participação, rastreador e arredondamento
- [x] **R18 a R21** Serviços, adicionais e conflitos
- [x] **R22 a R24** Cupom, adesão combinada e mensalidade não editável
- [x] **R25 e R26** Validade de 7 dias e retrato que nunca muda

## Requisitos de qualidade

- [ ] **RQ01** Funciona de 360 a 1440 px, sem rolagem lateral
- [ ] **RQ02** Todo botão tem ação
- [x] **RQ03** Carregando, vazio e erro em toda lista e formulário
  - Prova: todas as listas e formulários, inclusive com a FIPE fora do ar.
- [ ] **RQ04** Uso por teclado, rótulo em todo campo e contraste adequado
- [x] **RQ05** Banco carregado: dá para cotar assim que abrir
  - Prova: banco publicado igual ao `data/dados.json`.
- [x] **RQ06** Proposta imprime em A4
  - Prova: PDF em A4 gerado a partir da proposta.
- [x] **RQ07** README e manual de como cotar, com imagens
  - Prova: README seguido do zero em uma cópia limpa, e manual com 8 imagens das telas atuais.

## Entrega

- [x] App publicado: [pantrex.vercel.app](https://pantrex.vercel.app)
- [x] Nome e identidade da marca
- [x] Commits com o Claude como coautor
- [x] Os 10 casos batem ao centavo
- [x] Um usuário de teste para cada perfil
- [x] Nenhuma chave secreta no código nem no histórico
- [x] Repositório público
- [x] Manual de como cotar, com imagens das telas atuais: [PDF](manual-como-cotar.pdf) e [texto](manual-como-cotar.md)
- [x] Observações: o que ficou de fora e as decisões

## Decisões de produto

| Decisão | Motivo |
| --- | --- |
| E-mail e placa são opcionais na nova negociação | No primeiro contato, o vendedor ainda não tem |
| O lead é salvo antes de cotar | Se a conversa parar no meio, o contato não se perde |
| O preço é calculado e gravado só pelo servidor | Ninguém grava um preço inventado |
| A proposta não mostra telefone, e-mail nem placa | O link circula pelo WhatsApp |
| Cotação fora da tabela não gera link | Não há preço a propor; o vendedor vê o motivo e o que fazer |
| Tabela de preços nova nasce como cópia de outra | Sem lista de veículos, a regional inteira sairia sem cobertura |
| Uma tela de Conferência no administrador | Quem avalia confere os próprios casos |
| Cupom `0` é entrada inválida | Leitura literal da regra R22 |
