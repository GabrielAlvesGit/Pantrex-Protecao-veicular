# Observações da entrega

## Para conferir os casos

Entre como administrador e abra **Configuração › Conferência**. Os 10 casos rodam na hora, no mesmo cálculo e com as mesmas tabelas da cotação de verdade. Para os casos que não vieram no teste, cole o JSON na mesma tela: um caso, uma lista ou só a entrada.

## Decisões

| Decisão | Motivo |
| --- | --- |
| O preço é calculado e gravado só pelo servidor | A tela envia escolhas, nunca valores. Ninguém grava um preço inventado |
| A cotação guarda uma cópia completa do resultado | Mudar a tabela não muda o que o cliente já recebeu (R26). O banco recusa alterar uma cotação gerada |
| Se o preço mudar com a tela aberta, o sistema avisa antes de gerar | O vendedor não envia um valor diferente do que falou |
| O contato é salvo antes de cotar, com e-mail e placa opcionais | No primeiro contato o vendedor ainda não tem tudo, e a conversa pode parar no meio |
| A proposta não mostra telefone, e-mail nem placa | O link circula pelo WhatsApp |
| Veículo fora da tabela gera cotação sem link | Não há preço a propor, mas o contato não se perde |
| Enviar a proposta move a negociação sozinha | Menos uma coisa para o vendedor lembrar |
| Perder uma negociação pede o motivo | É o que mostra à associação onde ela perde venda |
| Tabela nova nasce como cópia de outra | Sem a lista de veículos, a regional inteira sairia sem cobertura |
| O teto de cada categoria sai das faixas, não de um campo à parte | O administrador pode mudar as faixas, e os dois nunca se contradizem (R11) |
| O login vale 3 dias, e cada conta fica em um aparelho por vez | Conta emprestada ou esquecida aberta não dá acesso para sempre. **Para testar em dupla, usem contas diferentes:** a mesma conta em dois lugares derruba a primeira |
| Pedidos demais ou senhas erradas do mesmo IP geram bloqueio | Segura robôs e tentativas de adivinhar senha sem atrapalhar uma equipe na mesma rede |

## O que os dados trazem e vale saber

- **Modelos comuns fora da lista.** A Honda CG 160, por exemplo, não está na lista de motos, então sai como fora da tabela. O sistema segue a lista à risca (R8). Vale a associação conferir.
- **Van e Caminhão não têm faixas** em nenhuma tabela, então saem como fora da tabela. Para vender, o administrador cadastra as faixas e, no caso do caminhão, um plano.
- **Nenhum adicional tem conflito cadastrado.** A regra R21 funciona e foi testada com um conflito criado para isso: marcar um desmarca o outro.
- **Cupom `0`** é tratado como entrada inválida, pela leitura literal da R22. Sem cupom, o campo fica vazio.

## O que ficou de fora

- **Edição da lista de veículos cobertos.** Uma tabela nova herda a lista da original. Mudar a lista exige nova carga.
- **Aceite da proposta pelo cliente.** Ele responde pelo WhatsApp, e o vendedor marca a venda.
- **Recuperar a senha por e-mail.** O administrador troca a senha em Usuários.
- **Excluir usuário.** Só desativar, para o histórico das negociações continuar com dono.

## Próximos passos que eu faria

1. Lembrete ao vendedor quando a proposta estiver para vencer.
2. Relatório de vendas e perdas por motivo, vendedor e regional.
3. Importar tabela de preços por planilha.
