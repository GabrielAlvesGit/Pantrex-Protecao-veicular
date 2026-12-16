"use client";

import { Tutorial, type Tela } from "@/components/ui/tutorial";

const DADOS_DA_NEGOCIACAO: Tela["passos"] = [
  { alvo: "cliente", titulo: "Quem é o cliente", texto: "Nome e celular bastam para começar. O e-mail pode ficar para depois." },
  { alvo: "veiculo", titulo: "Qual é o veículo", texto: "Escolha marca, modelo e ano: o valor FIPE vem sozinho. O estado onde ele circula define a tabela de preços." },
  { alvo: "salvar", titulo: "Salve e veja os preços", texto: "Os planos aparecem lado a lado. Escolha um, gere a cotação e mande a proposta pelo WhatsApp." },
];

const DO_VENDEDOR: Tela[] = [
  {
    nome: "Início",
    em: /^\/painel$/,
    rota: "/painel",
    passos: [
      { alvo: "nova", titulo: "Tudo começa aqui", texto: "Chegou um cliente? Toque em Nova negociação, no menu de qualquer tela." },
      { alvo: "resumo", titulo: "O seu mês em três números", texto: "Negociações abertas, propostas enviadas e vendas. Toque em um número para ver de onde ele vem." },
      { alvo: "hoje", titulo: "O que fazer primeiro", texto: "Quem falta cotar, quem espera a proposta e o que está vencendo, do mais urgente para o menos." },
    ],
  },
  { nome: "Nova negociação", em: /^\/painel\/negociacoes\/nova$/, rota: "/painel/negociacoes/nova", passos: DADOS_DA_NEGOCIACAO },
  {
    nome: "Funil",
    em: /^\/painel\/funil$/,
    rota: "/painel/funil",
    passos: [
      { alvo: "etapas", titulo: "Cada coluna é uma etapa", texto: "Arraste o cartão ou use o botão Mover. Gerar e enviar a cotação já movem sozinhos." },
      { alvo: "filtros", titulo: "Ache rápido", texto: "Busque por cliente, placa ou veículo, ou veja só as propostas que estão vencendo." },
    ],
  },
  {
    nome: "Cotações",
    em: /^\/painel\/cotacoes$/,
    rota: "/painel/cotacoes",
    passos: [{ alvo: "cotacoes", titulo: "Tudo o que já foi cotado", texto: "Cada cotação tem número e não muda mais. Abra a proposta para ver o que o cliente recebeu." }],
  },
  {
    nome: "Cotar",
    em: /^\/painel\/negociacoes\/[^/]+\/cotar$/,
    passos: [
      { alvo: "ajustes", titulo: "Cupom e data", texto: "O cupom desconta só na mensalidade. A data define qual tabela de preços vale." },
      { alvo: "planos", titulo: "Compare e escolha", texto: "O que muda de um plano para o outro vem em destaque. Marque adicionais e combine a adesão aqui mesmo." },
      { alvo: "gerar", titulo: "Gere a cotação", texto: "Ela ganha um número, vale 7 dias e os valores não mudam mais. Sem plano escolhido, o cliente decide na proposta." },
    ],
  },
  { nome: "Corrigir a negociação", em: /^\/painel\/negociacoes\/[^/]+\/editar$/, passos: DADOS_DA_NEGOCIACAO },
  {
    nome: "Negociação",
    em: /^\/painel\/negociacoes\/[^/]+$/,
    passos: [
      { alvo: "cotacao", titulo: "A cotação atual", texto: "Daqui você envia a proposta pelo WhatsApp ou copia o link. Para mudar algo, faça uma nova cotação." },
      { alvo: "historico", titulo: "O que já aconteceu", texto: "Mostra cada passo da negociação, inclusive quando o cliente abriu a proposta." },
    ],
  },
];

const cadastro = (nome: string, endereco: string, texto: string, noCompleto = false): Tela => ({
  nome,
  em: new RegExp(`^/painel/config/${endereco}$`),
  rota: noCompleto ? `/painel/config/${endereco}` : undefined,
  passos: [{ alvo: "lista", titulo: nome, texto }],
});

const DO_ADMINISTRADOR: Tela[] = [
  cadastro("Tabelas de preços", "tabelas", "Cada regional usa a tabela que vale no dia. Para mudar preços, crie a próxima a partir da atual.", true),
  cadastro("Planos", "planos", "Abra um plano para mudar os serviços de cada regional e os adicionais que ele oferece."),
  cadastro("Adicionais", "adicionais", "O preço muda nas próximas cotações. As que já foram geradas ficam como estão."),
  cadastro("Serviços", "servicos", "São os itens que formam os planos. O nome escrito aqui é o que o cliente lê na proposta."),
  cadastro("Regionais", "regionais", "Cada estado pertence a uma regional só, e é ela que define os preços."),
  cadastro("Bases de vendas", "bases", "A base diz em quais regionais cada equipe pode vender."),
  cadastro("Usuários", "usuarios", "O lápis edita os dados. O outro ícone tira ou devolve o acesso na hora.", true),
  {
    nome: "Conferência",
    em: /^\/painel\/config\/conferencia$/,
    rota: "/painel/config/conferencia",
    passos: [{ alvo: "casos", titulo: "O cálculo está certo?", texto: "O sistema refaz 10 cotações de resultado conhecido. Mais abaixo, dá para colar outros casos." }],
  },
  {
    nome: "Cadastro",
    em: /^\/painel\/config\/[^/]+\/[^/]+$/,
    passos: [{ alvo: "formulario", titulo: "Preencha e salve", texto: "Se faltar algo, o campo fica em vermelho e diz o que fazer. O que você mudar vale para as próximas cotações." }],
  },
];

const TODAS = [...DO_VENDEDOR, ...DO_ADMINISTRADOR];

export function TutorialDoPainel({ admin }: { admin: boolean }) {
  return (
    <Tutorial
      telas={admin ? TODAS : DO_VENDEDOR}
      chave={admin ? "administrador" : "vendedor"}
      convite="Conheça o sistema em um minuto. Depois, o botão Tutorial fica em cada tela."
      className="top-20 lg:top-5"
    />
  );
}
