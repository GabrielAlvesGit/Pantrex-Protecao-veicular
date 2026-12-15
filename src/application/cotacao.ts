import { cotar } from "@/domain/motor/cotar";
import type { Ajustes, Negociacao, Retrato } from "@/domain/negociacao";
import type { CodigoDeErro, Configuracao, EntradaDaCotacao, MarcaDaLista, ResultadoDaCotacao } from "@/domain/tipos";

/** De onde vêm os preços. */
export interface FontesDePreco {
  lerConfiguracao(): Promise<Configuracao>;
  lerVeiculosDaMarca(marca: string): Promise<MarcaDaLista[]>;
}

export interface PedidoDeGravacao {
  token: string;
  chave: string;
  negociacao_id: string;
  criado_por: string;
  status: "ok" | "fora_da_tabela";
  data: string;
  valida_ate: string | null;
  mensalidade_centavos: number | null;
  retrato: Retrato;
}

export interface GravadorDeCotacao {
  gravar(pedido: PedidoDeGravacao): Promise<{ id: string; numero: number; token: string }>;
}

export function montarEntrada(negociacao: Negociacao, ajustes: Ajustes): EntradaDaCotacao {
  return {
    ...ajustes,
    uf: negociacao.uf,
    tipo: negociacao.tipo,
    marca: negociacao.marca,
    modelo: negociacao.modelo,
    ano_modelo: negociacao.ano_modelo,
    valor_fipe_centavos: negociacao.valor_fipe_centavos,
  };
}

export async function calcularCotacao(fontes: FontesDePreco, entrada: EntradaDaCotacao) {
  const [config, veiculos] = await Promise.all([
    fontes.lerConfiguracao(),
    fontes.lerVeiculosDaMarca(entrada.marca),
  ]);
  return { resultado: cotar(entrada, config, veiculos), config };
}

/** Os preços que a pessoa tinha na tela. Serve para avisar se a tabela mudou nesse meio-tempo. */
export function resumoDosPrecos(r: ResultadoDaCotacao): string {
  if (r.status !== "ok") return JSON.stringify(r);
  return JSON.stringify([
    r.participacao.valor_centavos,
    r.planos.map((p) => [p.plano, p.mensalidade_final_centavos, p.adesao_final_centavos]),
  ]);
}

export type CotacaoGerada =
  | { situacao: "gerada"; id: string; numero: number; token: string }
  | { situacao: "erro"; codigo: CodigoDeErro }
  | { situacao: "preco_mudou"; resultado: ResultadoDaCotacao };

/** Recalcula com a tabela deste momento e grava o retrato (R26). Nunca recebe preço pronto. */
export async function gerarCotacao(
  deps: { fontes: FontesDePreco; gravador: GravadorDeCotacao; sortearToken: () => string },
  pedido: {
    negociacao: Negociacao;
    ajustes: Ajustes;
    chave: string;
    resumoVisto: string;
    autor: { id: string; nome: string; whatsapp: string };
  },
): Promise<CotacaoGerada> {
  const { negociacao, ajustes, chave, autor } = pedido;
  const entrada = montarEntrada(negociacao, ajustes);
  const { resultado, config } = await calcularCotacao(deps.fontes, entrada);

  if (resultado.status === "erro") return { situacao: "erro", codigo: resultado.codigo };
  if (resumoDosPrecos(resultado) !== pedido.resumoVisto) return { situacao: "preco_mudou", resultado };

  const nomear = (lista: { id: string; nome: string }[], id: string) => ({
    id,
    nome: lista.find((x) => x.id === id)?.nome ?? id,
  });
  const escolhido = resultado.status === "ok" ? resultado.planos.find((p) => p.selecionado) : undefined;

  const gravada = await deps.gravador.gravar({
    token: deps.sortearToken(),
    chave,
    negociacao_id: negociacao.id,
    criado_por: autor.id,
    status: resultado.status,
    data: entrada.data,
    valida_ate: resultado.status === "ok" ? resultado.valida_ate : null,
    mensalidade_centavos: escolhido?.mensalidade_final_centavos ?? null,
    retrato: {
      versao: 1,
      vendedor: { nome: autor.nome, whatsapp: autor.whatsapp },
      base: nomear(config.bases, entrada.base),
      cliente: { nome: negociacao.cliente_nome },
      veiculo: {
        tipo: negociacao.tipo,
        marca: negociacao.marca,
        modelo: negociacao.modelo,
        ano_modelo: negociacao.ano_modelo,
        placa: negociacao.placa,
        valor_fipe_centavos: negociacao.valor_fipe_centavos,
        uf: negociacao.uf,
      },
      entrada,
      regional: nomear(config.regionais, resultado.regional),
      tabela: nomear(config.tabelas, resultado.tabela),
      categoria: resultado.categoria ? nomear(config.categorias, resultado.categoria) : null,
      resultado,
    },
  });
  return { situacao: "gerada", ...gravada };
}
