import type {
  CodigoDeErro,
  EntradaDaCotacao,
  ResultadoForaDaTabela,
  ResultadoOk,
  TipoDeVeiculo,
} from "./tipos";

export const ETAPAS = {
  novo_lead: "Novo lead",
  cotacao: "Cotação",
  em_negociacao: "Em negociação",
  venda: "Venda",
  perdida: "Perdida",
} as const;

export type Etapa = keyof typeof ETAPAS;
export const ORDEM_DAS_ETAPAS = Object.keys(ETAPAS) as Etapa[];
export const ETAPAS_ABERTAS: Etapa[] = ["novo_lead", "cotacao", "em_negociacao"];

export const TIPOS_DE_VEICULO: Record<TipoDeVeiculo, string> = { carro: "Carro", moto: "Moto", caminhao: "Caminhão" };

export interface Negociacao {
  id: string;
  vendedor_id: string;
  etapa: Etapa;
  motivo_perda: string | null;
  cliente_nome: string;
  cliente_celular: string;
  cliente_email: string | null;
  placa: string | null;
  tipo: TipoDeVeiculo;
  marca: string;
  modelo: string;
  ano_modelo: number | null;
  valor_fipe_centavos: number;
  uf: string;
  criado_em: string;
  atualizado_em: string;
}

/** O que o vendedor decide na cotação. O veículo vem da negociação, e o preço, da tabela. */
export interface Ajustes {
  data: string;
  base: string;
  plano: string | null;
  adicionais: Record<string, string[]>;
  adesoes: Record<string, number>;
  cupom_pct: number | null;
}

interface ComNome {
  id: string;
  nome: string;
}

/** R26: tudo o que a cotação precisa para ser lida no futuro, mesmo que o cadastro mude. */
export interface Retrato {
  versao: 1;
  vendedor: { nome: string; whatsapp: string };
  base: ComNome;
  cliente: { nome: string };
  veiculo: Pick<Negociacao, "tipo" | "marca" | "modelo" | "ano_modelo" | "placa" | "valor_fipe_centavos" | "uf">;
  entrada: EntradaDaCotacao;
  regional: ComNome;
  tabela: ComNome;
  categoria: ComNome | null;
  resultado: ResultadoOk | ResultadoForaDaTabela;
}

export interface Cotacao {
  id: string;
  numero: number;
  token: string;
  negociacao_id: string;
  criado_em: string;
  status: "ok" | "fora_da_tabela";
  data: string;
  valida_ate: string | null;
  mensalidade_centavos: number | null;
  retrato: Retrato;
}

export const MENSAGEM_DE_ERRO: Record<CodigoDeErro, string> = {
  entrada_invalida: "Confira a data, o valor FIPE, o cupom e a adesão: algum deles não é válido.",
  base_inexistente: "Essa base não existe mais. Escolha outra base.",
  uf_sem_regional: "Nenhuma regional atende esse estado. O administrador pode incluí-lo em Configuração, Regionais.",
  uf_obrigatoria: "Escolha o estado onde o veículo circula.",
  regional_fora_da_base: "A sua base não atende o estado desse veículo. Escolha outra base ou fale com o administrador.",
  sem_tabela_vigente: "Não há tabela de preços valendo nessa data para o estado do veículo. Escolha outra data.",
  sem_plano_na_faixa: "Nenhum plano tem preço para esse valor FIPE. Fale com o administrador.",
  plano_indisponivel: "O plano escolhido não está disponível para esse veículo. Escolha outro.",
  adicionais_conflitantes: "Esses adicionais não podem ir juntos no mesmo plano. Desmarque um deles.",
};

export function explicarForaDaTabela(
  r: Pick<ResultadoForaDaTabela, "motivo" | "teto_centavos" | "cobre_desde">,
  categoria: string | null,
  emReais: (centavos: number) => string,
): string {
  const tipo = categoria ? `na categoria ${categoria}` : "nessa categoria";
  switch (r.motivo) {
    case "nao_coberto":
      return "Não há plano para esse veículo. Se você digitou o modelo à mão, confira se está escrito como na tabela FIPE.";
    case "ano_nao_coberto":
      return `Esse veículo é mais antigo do que a gente cobre. Para essa marca, a cobertura começa no ano ${r.cobre_desde}.`;
    case "sem_faixa":
      return `Ainda não há preço para veículos ${tipo}.`;
    case "acima_do_teto":
      return `O valor FIPE passa do limite de ${emReais(r.teto_centavos ?? 0)} ${tipo}.`;
  }
}
