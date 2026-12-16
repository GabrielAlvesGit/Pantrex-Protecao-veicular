# Como fazer uma cotação

Do primeiro contato à proposta no WhatsApp, em cinco passos. Também em [PDF](manual-como-cotar.pdf).

Entre em [pantrex.vercel.app/entrar](https://pantrex.vercel.app/entrar) com o e-mail e a senha que o administrador criou para você.

No primeiro login, um tutorial de um minuto mostra o sistema, e dá para pular. Depois, o botão **Tutorial** de cada tela explica só ela ou tudo de novo.

## 1. Cadastre o cliente e o veículo

Toque em **Nova negociação**. Com o nome, o celular e o veículo já dá para cotar. E-mail e placa podem ficar para depois.

![Formulário de nova negociação com cliente e veículo preenchidos](imagens/1-negociacao.png)

- Escolha marca, modelo e ano. O valor FIPE aparece sozinho.
- Não achou o modelo, ou a FIPE está fora do ar? Toque em **Digitar à mão**.
- O **estado onde circula** define a tabela de preços. É onde o veículo roda, não onde o cliente mora.

Toque em **Salvar e ver os preços**. Se a conversa parar aqui, **Salvar e cotar depois** guarda o contato.

## 2. Compare os planos e ajuste

Os planos aparecem lado a lado, já com a mensalidade do veículo. O que um plano tem e o outro não vem em destaque.

![Comparação dos planos Essencial e Principal, com cupom de 10%](imagens/2-planos.png)

| Ajuste | Como funciona |
| --- | --- |
| Adicionais | Somam na mensalidade do plano em que você marcar |
| Cupom | 5, 10 ou 15% de desconto na mensalidade. Não muda a adesão |
| Adesão | Vem da tabela. Digite outro valor se vocês combinarem |
| Data da cotação | Vale a tabela de preços daquele dia |

A **participação** é o que o cliente paga só se precisar acionar a proteção. Ela depende do veículo, não do plano.

Toque em **Gerar cotação**. Sem plano escolhido também funciona: a proposta mostra os preços e o cliente decide.

## 3. Envie a proposta

A cotação ganha um número e vale por 7 dias. Os valores dela não mudam mais, nem se a tabela mudar amanhã.

![Cotação gerada, com os botões Enviar pelo WhatsApp e Copiar link](imagens/3-cotacao.png)

**Enviar pelo WhatsApp** abre a conversa com a mensagem pronta. **Copiar link** serve para qualquer outro canal. Nos dois casos, a negociação passa para **Em negociação** e o envio fica no histórico.

## 4. O que o cliente vê

O link abre direto no celular, sem senha. O cliente pode falar com você pelo botão do WhatsApp ou salvar a proposta em PDF.

![Proposta aberta em dois celulares, com os dados do cliente e o plano](imagens/4-proposta.png)

Quando a proposta é aberta, o histórico da negociação avisa você.

## 5. Acompanhe no funil

Arraste o cartão para a etapa certa ou use o botão **Mover**. Para marcar como **Perdida**, conte o motivo.

![Funil com as negociações por etapa](imagens/5-funil.png)

O **Início** mostra o que fazer hoje: quem falta cotar, quem espera a proposta e qual proposta está vencendo.

## Quando aparece “Veículo fora da tabela”

A associação não cobre aquele modelo, aquele ano ou aquele valor. A tela diz qual é o caso.

![Aviso de veículo fora da tabela](imagens/fora-da-tabela.png)

Confira se o veículo está certo. Se estiver, gere a cotação assim mesmo: o contato fica registrado, sem preço e sem link de proposta.

## Para o administrador

**Mudar preços.** Em **Configuração › Tabelas de preços**, crie uma **Nova tabela**. Ela começa como cópia da atual: mude os valores e escolha a partir de que dia vale.

![Nova tabela de preços, com as faixas de valor](imagens/tabela-de-precos.png)

**Conferir o cálculo.** Em **Configuração › Conferência**, o sistema refaz 10 cotações de resultado conhecido e mostra qualquer diferença. Dá para colar outros casos em JSON.

![Conferência com 10 de 10 casos batendo](imagens/conferencia.png)

**Criar um vendedor.** Em **Configuração › Usuários**, informe nome, WhatsApp, e-mail, senha e base. Quando a pessoa sair da equipe, clique no ícone **Tirar o acesso** na linha dela: ela cai na hora e as negociações continuam guardadas. O mesmo ícone devolve o acesso.
