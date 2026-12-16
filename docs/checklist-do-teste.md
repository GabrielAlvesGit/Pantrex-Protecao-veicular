# Checklist do teste

Tudo o que o manual do teste (PDF) e o [playbook](../data/playbook.md) pedem, item por item. Conferido em 15/12/2026 e revisado em 16/12/2026. Prazo da entrega: **quinta-feira, 17/12/2026, às 19h**.

| Coluna | O que significa |
| --- | --- |
| **Feito** ✅ | Existe e foi provado. A prova está na linha |
| **Feito** 🔁 | Existe e já foi provado, mas o código mudou depois. Precisa testar de novo |
| **Feito** ⬜ | Falta fazer, ou ninguém provou ainda |
| **Revisão** | ✅ ou ❌ de quem testou por conta própria. Em 16/12 tudo foi testado de novo, no código, no banco e no site publicado. Em branco fica o que depende de uma pessoa ou de opinião |

## O que falta

| # | O que falta | Peso | Quem resolve |
| --- | --- | --- | --- |
| F1 | Deixar o repositório público. Hoje ele responde 404 para quem não entrou no GitHub | **Reprova** | Gabriel |
| F3 | Enviar a entrega na página do teste: link, repositório, manual, acessos e observações | **Reprova** | Gabriel |
| F8 | Decidir se cria outro administrador de teste. Cada conta aceita um login por vez, então duas pessoas no mesmo acesso se derrubam | Médio | Gabriel |
| F9 | Abrir a proposta em um celular de verdade e mandar uma pelo WhatsApp. Em tela simulada está tudo certo | Baixo | Gabriel |
| F10 | Decidir se apaga as negociações "Cliente Teste" e "vweve", que aparecem no Início de quem avalia | Baixo | Gabriel |
| F12 | Na página Sobre nós, o menu em vidro perde leitura enquanto passa por cima da faixa escura | Baixo | Gabriel decide, Claude ajusta |

Resolvidos em 16/12: F2 (imagens do manual e PDF) e F11 (README seguido do zero).

## 1. O que reprova

| Feito | Item | Prova | Revisão |
| :---: | --- | --- | :---: |
| ✅ | App publicado | [pantrex.vercel.app](https://pantrex.vercel.app) responde, com o banco conectado | ✅ |
| ⬜ | Repositório entregue e público | Está no GitHub, mas fechado (F1) | ❌ |
| ✅ | Manual pronto | [PDF](manual-como-cotar.pdf) de 5 páginas e [texto](manual-como-cotar.md), com 8 imagens das telas atuais. O link só abre para quem avalia depois do F1 | ✅ |
| ✅ | Abre em aba anônima | 7 páginas públicas abertas em um navegador limpo | ✅ |
| ✅ | O acesso de teste entra | Administrador e vendedor entraram no site publicado | ✅ |
| ✅ | Do cliente à proposta, sem travar | Caminho inteiro pela tela, do cadastro ao PDF. Voltar e trocar o veículo também funciona | ✅ |
| ✅ | Os 10 casos batem ao centavo | 10 de 10 digitados na tela do site publicado em 16/12, do cadastro à proposta aberta sem login: preços, adesão, participação, serviços e validade. Também 10 de 10 na Conferência, nos testes e na calculadora independente | ✅ |
| ✅ | Os casos que não vimos | 322 casos gerados pela calculadora independente batem com o sistema. Em 16/12, mais 18.672 casos novos, sem nenhuma diferença | ✅ |
| ✅ | Todo botão tem ação | Os 408 botões vistos nas telas têm ação ligada, e 169 links respondem. A Configuração foi testada gravando de verdade | ✅ |
| ✅ | Sem tela de mentira nem valor no código | Preços, planos e serviços vêm do banco. Busca no código não achou preço fixo | ✅ |
| ✅ | Login de verdade | 15 de 15 rotas internas mandam para a entrada quem não entrou | ✅ |
| ✅ | Nenhuma chave secreta no código | Nenhuma no código nem em todo o histórico do Git. Só o `.env.example` está no repositório | ✅ |
| ✅ | Commits com o Claude | Todos têm o Claude como coautor, conferido no histórico inteiro em 16/12 | ✅ |

## 2. Visual (0 a 2 pontos cada) e marca

Os quatro pontos valem de 0 a 2, e a nota é de quem avalia. O check diz que os fatos da linha foram conferidos em 16/12.

| Feito | Item | Prova | Revisão |
| :---: | --- | --- | :---: |
| ✅ | A proposta tem cara de documento | Capa com a marca, número, emissão, validade, dados do cliente, conta do preço aberta e assinatura do vendedor. Sai em PDF A4 de 2 páginas | ✅ |
| ✅ | Funciona no celular | 24 telas medidas no site publicado em 390 e 360 px: nenhuma rola para o lado. Em tela simulada (F9) | ✅ |
| ✅ | As telas são consistentes | Mesmos botões, campos, listas, avisos e ícones nas 16 telas do painel. Falta o menu da página Sobre nós (F12) | ✅ |
| ✅ | O fluxo foi pensado para quem vende | O Início mostra o que fazer hoje. Gerar e enviar a cotação movem o funil sozinhos. O caminho inteiro cabe em um vídeo de 2 minutos | ✅ |
| ✅ | Marca própria, com nome e identidade | Pantrex: nome, logo, cores e tipografia no site, no painel e na proposta | ✅ |

## 3. Stack

| Feito | Item | Prova | Revisão |
| :---: | --- | --- | :---: |
| ✅ | Next.js | Versão 16, no `package.json` | ✅ |
| ✅ | TypeScript | Verificação de tipos sem erro | ✅ |
| ✅ | Supabase | Banco, login e regras de acesso | ✅ |
| ✅ | Construído com IA | Claude Code, registrado nos commits e no README | ✅ |

## 4. A negociação, passo a passo

| Feito | Item | Prova | Revisão |
| :---: | --- | --- | :---: |
| ✅ | **Nova negociação:** cliente com nome, celular e e-mail | Pela tela. Dados inválidos são recusados sem perder o que foi digitado | ✅ |
| ✅ | Veículo com placa, tipo, marca, modelo, ano, valor FIPE e estado | Pela tela | ✅ |
| ✅ | Busca na API da FIPE | Marca, modelo, ano e valor, no site publicado | ✅ |
| ✅ | Digitar o valor à mão | Com a FIPE fora do ar ainda dá para cotar | ✅ |
| ✅ | **Cotar:** planos lado a lado | Pela tela, com Essencial e Principal | ✅ |
| ✅ | Cada plano mostra mensalidade, adesão, participação e serviços | Valores iguais aos dos casos | ✅ |
| ✅ | **Ajustar:** escolher o plano | A proposta destaca o escolhido | ✅ |
| ✅ | Marcar adicionais | O preço soma na hora e fica igual na proposta | ✅ |
| ✅ | Aplicar cupom de 5, 10 ou 15% | Os três testados pela tela | ✅ |
| ✅ | Combinar a adesão | O valor combinado aparece na proposta, e valor mal digitado segura o botão Gerar | ✅ |
| ✅ | **Gerar a cotação:** ganha um número | Clique duplo gera uma cotação só | ✅ |
| ✅ | Vira um retrato que não muda | O banco recusa alterar e apagar, até com a chave do servidor | ✅ |
| ✅ | Mudar um valor depois não mexe no que já foi cotado | Teste com preço e serviço alterados: a cotação antiga fica igual e a nova sai com o valor novo. Se o preço muda com a tela aberta, o sistema avisa e não grava | ✅ |
| ✅ | Fora da tabela também grava, sem planos e com o motivo | Teto, ano, modelo sem cobertura e categoria sem faixa | ✅ |
| ✅ | **Funil:** a negociação anda entre as etapas | Arrastando o cartão e pelo botão Mover | ✅ |
| ✅ | Etapas: Novo lead, Cotação, Em negociação, Venda e Perdida | As cinco no site publicado. Perdida pede o motivo | ✅ |

## 5. A proposta

| Feito | Item | Prova | Revisão |
| :---: | --- | --- | :---: |
| ✅ | Link público, sem login | Aberta em um navegador que nunca entrou no sistema | ✅ |
| ✅ | Marca da seguradora | Logo e cores da Pantrex | ✅ |
| ✅ | Número e validade | Visto na proposta publicada | ✅ |
| ✅ | Cliente, veículo, valor FIPE e estado onde circula | Visto na proposta publicada | ✅ |
| ✅ | Planos com mensalidade e serviços | Visto na proposta publicada | ✅ |
| ✅ | Adesão e participação | Visto na proposta publicada | ✅ |
| ✅ | Como falar com o vendedor | Nome, WhatsApp e botão que abre a conversa | ✅ |
| ✅ | Cabe na tela do celular | Sem rolagem lateral em 390 e 360 px | ✅ |
| ✅ | Envio pelo WhatsApp | O link do botão foi aberto na página do WhatsApp: número do cliente certo e mensagem pronta, com plano, preço, link e validade. Nenhuma mensagem foi enviada de verdade (F9) | ✅ |

## 6. Menus

| Feito | Item | Prova | Revisão |
| :---: | --- | --- | :---: |
| ✅ | Início, com negociações abertas, propostas enviadas e vendas | Números visíveis no site publicado | ✅ |
| ✅ | Funil e Nova negociação | Pela tela | ✅ |
| ✅ | Cotações, com o histórico e a proposta de cada uma | Busca por número, cliente e placa | ✅ |
| ✅ | Configuração com os 7 cadastros | Todos abrem pelo menu do administrador | ✅ |
| ✅ | Configuração só para o administrador | O vendedor foi barrado em 10 de 10 endereços, e o banco recusa a escrita dele | ✅ |
| ✅ | Sem login, ninguém vê nem muda nada | Rotas, API e tabelas do banco recusam | ✅ |

## 7. O que precisa ser editável

Tudo aqui foi criado, editado e excluído pela tela no site publicado em 16/12, com cadastros de teste apagados no fim. Depois, o banco foi comparado com o `dados.json` e está igual.

| Feito | Item | Prova | Revisão |
| :---: | --- | --- | :---: |
| ✅ | Regionais: os estados de cada uma | Acre levado para uma regional de teste e devolvido ao Norte | ✅ |
| ✅ | Bases: as regionais que cada uma atende | Criada, com as regionais trocadas. Base em uso não é excluída | ✅ |
| ✅ | Serviços: nome | Criado, renomeado e excluído. Nome repetido é recusado | ✅ |
| ✅ | Adicionais: nome e preço | O preço novo apareceu na cotação seguinte do vendedor | ✅ |
| ✅ | Planos: o que cada um inclui em cada regional | Plano criado só no Sudeste. O serviço tirado sumiu da cotação | ✅ |
| ✅ | Planos: os adicionais que cada um oferece | O adicional tirado sumiu da cotação. Marcar um conflitante desmarca o outro | ✅ |
| ✅ | Tabelas de preços: vigência | Datas que se cruzam geram aviso, e tabela sem data não salva | ✅ |
| ✅ | Tabelas de preços: o valor de cada faixa | 15 faixas preenchidas e vistas na cotação. Faixa sobreposta e adesão mal digitada não salvam | ✅ |
| ✅ | Usuários: criar e editar | Criado e editado. Editar quem está sem acesso não devolve o acesso | ✅ |
| ✅ | Usuários: tirar e devolver o acesso | A pessoa caiu na hora, não entrou de novo e voltou a entrar depois de devolvido | ✅ |

A lista de veículos é só importada, como o manual permite.

## 8. Dados carregados

| Feito | Item | Prova | Revisão |
| :---: | --- | --- | :---: |
| ✅ | 5 regionais, 8 bases, 3 planos, 26 serviços e 5 adicionais | Contados no banco publicado | ✅ |
| ✅ | 6 categorias e 6 tabelas de preço | Contadas no banco publicado | ✅ |
| ✅ | 298 faixas de preço e as listas de veículos | Banco comparado de novo com o `dados.json` em 16/12: 298 faixas e 472 marcas iguais. A única diferença é o teto, que sai das faixas | ✅ |
| ✅ | Dá para cotar assim que abrir | Cotação feita no sistema sem nenhum preparo | ✅ |

## 9. Regras do cálculo

Onde está a prova: **casos** são os 10 do teste, **amostra** são os 322 da calculadora independente e **teste** é o teste próprio da regra em `tests/motor.test.ts` ou `tests/banco.test.ts`.

| Feito | Regra | O que pede | Prova | Revisão |
| :---: | :---: | --- | --- | :---: |
| ✅ | R1 | A regional sai do estado. Fora de todas: `uf_sem_regional` | Casos e amostra | ✅ |
| ✅ | R2 | Sem estado, só cota a base com uma regional. Senão: `uf_obrigatoria` | Amostra e teste | ✅ |
| ✅ | R3 | A base precisa atender a regional: `regional_fora_da_base`, `base_inexistente` | Amostra e teste | ✅ |
| ✅ | R4 | Tabela vigente na data, com as duas pontas. Vale a mais recente. Nenhuma: `sem_tabela_vigente` | P01, P08, amostra e teste | ✅ |
| ✅ | R5 | O tipo define as categorias. Caminhão não consulta lista | P01, P05 e amostra | ✅ |
| ✅ | R6 | Cada tabela usa a própria lista de veículos | P08 | ✅ |
| ✅ | R7 | Compara sem acento, caixa nem pontuação | Casos e teste | ✅ |
| ✅ | R8 | Versão exata, depois família mais longa, depois desempate. Senão: `nao_coberto` | Casos, amostra e teste | ✅ |
| ✅ | R9 | Ano mínimo da marca: `ano_nao_coberto`. Sem ano, não confere | Amostra e teste | ✅ |
| ✅ | R10 | Faixa com as duas pontas. Categoria sem faixa: `sem_faixa` | P02 e amostra | ✅ |
| ✅ | R11 | Acima do teto não cota e informa o teto: `acima_do_teto` | P06, amostra e teste | ✅ |
| ✅ | R12 | Planos com preço na faixa e na regional, em ordem | Casos e teste | ✅ |
| ✅ | R13 | `sem_plano_na_faixa` e `plano_indisponivel` | Amostra e teste | ✅ |
| ✅ | R14 | Adesão da faixa ou, se vazia, a padrão da tabela | P01 e teste | ✅ |
| ✅ | R15 | Participação única, fixa ou percentual da FIPE | Casos | ✅ |
| ✅ | R16 | Rastreador só informa, sem preço | Teste | ✅ |
| ✅ | R17 | Meio centavo para cima | P10 e teste | ✅ |
| ✅ | R18 | Serviços do plano naquela regional, na ordem e com o detalhe | Casos e teste | ✅ |
| ✅ | R19 | Adicionais da composição, com o preço dela. O de fora é ignorado | P07 e teste | ✅ |
| ✅ | R20 | Adicional soma só na mensalidade final | P07 e teste | ✅ |
| ✅ | R21 | Adicionais que se excluem: `adicionais_conflitantes` | Teste, com conflito criado para isso | ✅ |
| ✅ | R22 | Cupom de 5, 10 ou 15% só na mensalidade final. Outro: `entrada_invalida` | P10, amostra e teste | ✅ |
| ✅ | R23 | Adesão combinada de zero para cima, com a original guardada | Teste | ✅ |
| ✅ | R24 | Mensalidade não é editável | A tela envia só as escolhas. O servidor calcula | ✅ |
| ✅ | R25 | Vale até a data da cotação + 7 dias | Casos e teste | ✅ |
| ✅ | R26 | O retrato guarda tudo e nunca muda | Campos vistos no banco publicado, teste no banco e teste próprio em `tests/retrato.test.ts` | ✅ |

## 10. Antes de entregar

É a lista da última página do manual.

| Feito | Item | Prova | Revisão |
| :---: | --- | --- | :---: |
| ✅ | O app abre numa aba anônima | Seção 1 | ✅ |
| ✅ | O login de teste entra | Seção 1 | ✅ |
| ⬜ | Repositório público, com commits de IA | Os commits estão certos. Falta abrir o repositório (F1) | ❌ |
| ✅ | Nenhuma chave secreta no código | Seção 1 | ✅ |
| ✅ | Sem login, ninguém mexe na Configuração | Seção 6 | ✅ |
| ✅ | Tabelas carregadas | Seção 8 | ✅ |
| ✅ | Os 10 casos batem ao centavo | Seção 1 | ✅ |
| ✅ | Do cliente à proposta, e a negociação aparece no funil | Seção 4 | ✅ |
| ✅ | Todo botão faz alguma coisa | Seção 1 | ✅ |
| ✅ | A proposta abre sem login, no celular | Seção 5, em tela simulada | ✅ |
| ✅ | README com como rodar o projeto | [README](../README.md) seguido do zero em 16/12: cópia limpa do repositório e um Supabase novo, na máquina. As 6 migrations, a carga e os usuários entraram, os 90 testes passaram e uma cotação foi do login à proposta. Só o `supabase link` com um projeto na nuvem não foi repetido | ✅ |
| ⬜ | O manual no link enviado | O manual está pronto. Falta abrir o repositório (F1) e colar o link na página do teste (F3) | ⬜ |
| ⬜ | Um usuário de teste para cada perfil, no envio | Os usuários existem. Falta informar na página do teste (F3) | ⬜ |
| ✅ | Observações: o que ficou de fora e as decisões | [Observações da entrega](observacoes.md) | ✅ |

## 11. Além do pedido

| Feito | Item | Prova | Revisão |
| :---: | --- | --- | :---: |
| ✅ | Um login por conta: entrar em outro aparelho derruba o anterior | Dois navegadores com a mesma conta | ✅ |
| ✅ | O login vale 3 dias | Em um banco descartável, com a data do login envelhecida: com 2 dias, 23 h e 55 min a pessoa continua dentro, e com 3 dias e 1 min cai na tela de entrar com o aviso. O banco publicado tem a mesma regra | ✅ |
| ✅ | Bloqueio por IP | O site publicado barrou um teste rápido demais. O limite fica em 600 pedidos por minuto, com 5 minutos de bloqueio. Uma tela usa no máximo 34 | ✅ |
| ✅ | Abertura da página inicial: só o sol na tela toda, que recua até o banner | No site publicado, em seis tamanhos de tela. Quem pede menos movimento vê a página pronta | ✅ |
| ✅ | Página inicial rápida | Lighthouse no site publicado em 16/12: 97 e 98 no celular padrão e 88 com 3G. Acessibilidade, práticas e SEO em 100 | ✅ |
| ✅ | Tutorial no primeiro login e em cada tela | Percorrido até o fim como administrador e como vendedor | ✅ |
| ✅ | Cabeçalho em vidro da segunda seção em diante | No site publicado, nas páginas públicas. Falta o ajuste na página Sobre nós (F12) | ✅ |
| ✅ | Dois vídeos com voz e legenda, um do vendedor e um do administrador | 1 min 55 s cada, em 1920x1080, gravados no site publicado. Abrem pelo fim do [README](../README.md) e pelo alto do PDF do manual | ✅ |
| ✅ | Conferência: cole outros casos e veja a diferença | Um caso com 1 centavo a mais foi apontado. Sem internet, a tela avisa | ✅ |
| ✅ | Uso só pelo teclado e contraste das cores | Todo campo das telas visitadas tem rótulo. As cores de texto passam no contraste mínimo de 4,5, menos o branco sobre o índigo mais claro da capa (4,4). Só com o teclado dá para entrar, preencher uma negociação e cotar até o botão Gerar | ✅ |

## Para quem for revisar

- **Leia primeiro** o [playbook](../data/playbook.md). Se este checklist disser outra coisa, vale o playbook.
- **Não confie na coluna Feito.** Teste de novo e anote o que viu.
- **O banco é um só, o publicado.** Rodar na máquina também grava nele. Não apague nem mude preços sem o Gabriel autorizar, e desfaça o que criar.
- **Mudar um preço muda a Conferência.** Ela calcula com os valores de agora, então os 10 casos deixam de bater até o valor original voltar. As cotações já geradas não mudam.
- **Vá devagar no site publicado.** Mais de 600 pedidos por minuto bloqueiam o seu IP por 5 minutos.
- **O tutorial abre sozinho no primeiro login** de cada navegador. Aperte Esc ou toque em Pular para sair.
- **Use uma conta por vez.** Os testes automáticos também entram com os usuários de teste e derrubam quem estiver usando.

| Comando | O que confere |
| --- | --- |
| `npm run verificar` | Testes, tipos, lint e build |
| `npm test` | Só os testes, com os 10 casos, a amostra e as regras de acesso do banco. Grava uma negociação "Teste QA Banco" no banco publicado, que depois precisa ser apagada. O `npm run verificar` também |

Para conferir um caso novo, entre como administrador, abra **Configuração › Conferência** e cole o JSON.
