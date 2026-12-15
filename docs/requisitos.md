# Requisitos do sistema

O que o sistema precisa ter, tirado do manual do teste e do [playbook](../data/playbook.md). Cada item só recebe o check depois de testado, e a coluna **Como foi provado** diz onde.

## Requisitos funcionais

### Acesso
- [ ] **RF01** Login com e-mail e senha. Sem login, nenhuma tela interna abre.
- [ ] **RF02** Dois perfis: vendedor e administrador. A Configuração é só do administrador, na tela e no banco.
- [x] **RF25** O login vale 3 dias, e entrar em outro aparelho derruba o anterior na hora, com o motivo na tela.
- [x] **RF26** O IP que faz pedidos demais ou erra a senha muitas vezes fica bloqueado por alguns minutos.

### Negociação
- [ ] **RF03** Nova negociação com cliente (nome, celular, e-mail) e veículo (placa, tipo, marca, modelo, ano, valor FIPE e estado onde circula).
- [ ] **RF04** Busca na tabela FIPE, com opção de digitar tudo à mão.
- [ ] **RF05** Planos disponíveis lado a lado, com mensalidade, adesão, participação e serviços.
- [ ] **RF06** Ajustes: escolher o plano, marcar adicionais, aplicar cupom de 5, 10 ou 15% e combinar a adesão.
- [ ] **RF07** Data da cotação e base de vendas podem ser trocadas.
- [ ] **RF08** Veículo fora da tabela também grava, sem planos e com o motivo.
- [ ] **RF09** Cada erro de entrada explica o que fazer, sem apagar o que foi digitado.

### Cotação e proposta
- [ ] **RF10** A cotação gerada ganha um número e não muda mais, nem se a tabela mudar.
- [ ] **RF11** Histórico de cotações, com busca e link da proposta.
- [ ] **RF12** Proposta em link público, sem login, com a marca, que abre bem no celular.
- [ ] **RF13** Enviar pelo WhatsApp ou copiar o link.

### Funil
- [ ] **RF14** Etapas: Novo lead, Cotação, Em negociação, Venda e Perdida. O vendedor move entre elas.
- [ ] **RF15** Gerar a cotação e enviar a proposta movem a negociação sozinhas.
- [ ] **RF16** Início com o resumo do dia: negociações abertas, propostas enviadas e vendas.

### Configuração (só administrador)
- [ ] **RF17** Regionais e os estados de cada uma.
- [ ] **RF18** Bases e as regionais que cada base atende.
- [ ] **RF19** Serviços.
- [ ] **RF20** Adicionais e preços.
- [ ] **RF21** Planos: o que cada um inclui em cada regional e os adicionais que oferece.
- [ ] **RF22** Tabelas de preços: vigência e valores de cada faixa.
- [ ] **RF23** Usuários.
- [ ] **RF24** Conferência: roda os 10 casos e aceita outros casos, para quem avalia.

## Regras de cálculo

- [ ] **R1 a R3** Regional e base
- [ ] **R4** Tabela vigente na data
- [ ] **R5 a R9** Categoria, versão, família, desempate e ano mínimo
- [ ] **R10 e R11** Faixa e teto
- [ ] **R12 e R13** Planos disponíveis
- [ ] **R14 a R17** Adesão, participação, rastreador e arredondamento
- [ ] **R18 a R21** Serviços, adicionais e conflitos
- [ ] **R22 a R24** Cupom, adesão combinada e mensalidade não editável
- [ ] **R25 e R26** Validade de 7 dias e retrato que nunca muda

## Requisitos de qualidade

- [ ] **RQ01** Funciona de 360 a 1440 px, sem rolagem lateral
- [ ] **RQ02** Todo botão tem ação
- [ ] **RQ03** Carregando, vazio e erro em toda lista e formulário
- [ ] **RQ04** Uso por teclado, rótulo em todo campo e contraste adequado
- [ ] **RQ05** Banco carregado: dá para cotar assim que abrir
- [ ] **RQ06** Proposta imprime em A4
- [ ] **RQ07** README e manual de como cotar, com imagens

## Entrega

- [x] App publicado: [pantrex.vercel.app](https://pantrex.vercel.app)
- [x] Nome e identidade da marca
- [x] Commits com o Claude como coautor
- [ ] Os 10 casos batem ao centavo
- [ ] Um usuário de teste para cada perfil
- [ ] Nenhuma chave secreta no código nem no histórico
- [ ] Repositório público
- [ ] Manual de como cotar
- [ ] Observações: o que ficou de fora e as decisões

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
