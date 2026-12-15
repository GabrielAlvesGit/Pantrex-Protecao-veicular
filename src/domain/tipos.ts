/** Os nomes dos campos são os mesmos do data/dados.json. Dinheiro é sempre inteiro, em centavos. */

export type TipoDeVeiculo = "carro" | "moto" | "caminhao";

export interface Regional {
  id: string;
  nome: string;
  ufs: string[];
}

export interface Base {
  id: string;
  nome: string;
  publico: string;
  regionais: string[];
}

export interface Categoria {
  id: string;
  nome: string;
  tipo_veiculo: string;
  desempate: number;
}

export interface Servico {
  id: string;
  nome: string;
  tipo: string;
  descricao?: string | null;
}

export interface Adicional {
  id: string;
  nome: string;
  preco_centavos: number;
  conflita_com: string[];
}

export interface Composicao {
  servicos: { servico: string; detalhe?: string | null }[];
  adicionais: { adicional: string; preco_centavos: number }[];
}

export interface Plano {
  id: string;
  nome: string;
  descricao: string;
  tipo_veiculo: string;
  ordem: number;
  regionais: string[];
  composicao: Record<string, Composicao>;
}

export type Participacao = { tipo: "fixa"; centavos: number } | { tipo: "percentual"; bps: number };

export interface Faixa {
  categoria: string;
  fipe_de_centavos: number;
  fipe_ate_centavos: number;
  adesao_centavos: number | null;
  participacao: Participacao;
  cobra_rastreador: boolean;
  mensalidades: Record<string, number>;
}

export interface TabelaDePrecos {
  id: string;
  regional: string;
  nome: string;
  vigente_de: string;
  vigente_ate: string | null;
  adesao_padrao_centavos: number;
  lista_de_veiculos: string;
  faixas: Faixa[];
}

export interface Configuracao {
  regionais: Regional[];
  bases: Base[];
  categorias: Categoria[];
  servicos: Servico[];
  adicionais: Adicional[];
  planos: Plano[];
  tabelas: TabelaDePrecos[];
}

/** Uma marca dentro de uma categoria de uma lista de veículos. */
export interface MarcaDaLista {
  lista: string;
  categoria: string;
  marca: string;
  ano_minimo: number | null;
  familias: string[];
  versoes: string[];
}

export interface EntradaDaCotacao {
  data: string;
  base: string;
  uf?: string | null;
  tipo: TipoDeVeiculo;
  marca: string;
  modelo: string;
  ano_modelo?: number | null;
  valor_fipe_centavos: number;
  plano?: string | null;
  adicionais?: Record<string, string[]> | null;
  adesoes?: Record<string, number> | null;
  cupom_pct?: number | null;
}

export type CodigoDeErro =
  | "entrada_invalida"
  | "base_inexistente"
  | "uf_sem_regional"
  | "uf_obrigatoria"
  | "regional_fora_da_base"
  | "sem_tabela_vigente"
  | "sem_plano_na_faixa"
  | "plano_indisponivel"
  | "adicionais_conflitantes";

export type MotivoForaDaTabela = "nao_coberto" | "ano_nao_coberto" | "sem_faixa" | "acima_do_teto";

export interface AdicionalDoPlano {
  id: string;
  nome: string;
  preco_centavos: number;
  marcado: boolean;
}

export interface PlanoCotado {
  plano: string;
  nome: string;
  descricao: string;
  selecionado: boolean;
  servicos: string[];
  adicionais: AdicionalDoPlano[];
  mensalidade_original_centavos: number;
  adicionais_centavos: number;
  cupom_pct: number | null;
  mensalidade_final_centavos: number;
  adesao_original_centavos: number;
  adesao_final_centavos: number;
}

export interface ResultadoComErro {
  status: "erro";
  codigo: CodigoDeErro;
}

export interface ResultadoForaDaTabela {
  status: "fora_da_tabela";
  regional: string;
  tabela: string;
  categoria: string | null;
  motivo: MotivoForaDaTabela;
  teto_centavos: number | null;
  cobre_desde: number | null;
}

export interface ResultadoOk {
  status: "ok";
  regional: string;
  tabela: string;
  categoria: string;
  faixa: [number, number];
  participacao: { tipo: "fixa" | "percentual"; bps: number | null; valor_centavos: number };
  cobra_rastreador: boolean;
  adesao_final_centavos: number;
  planos: PlanoCotado[];
  valida_ate: string;
}

export type ResultadoDaCotacao = ResultadoComErro | ResultadoForaDaTabela | ResultadoOk;
