import dados from "../../../data/dados.json";

export interface PlanoDoSite {
  id: string;
  nome: string;
  descricao: string;
  veiculo: string;
  servicos: string[];
}

interface Composicao {
  servicos: { servico: string; detalhe?: string }[];
}

const nomeDoServico = new Map(dados.servicos.map((s) => [s.id, s.nome]));

/** Os planos com os serviços que valem em todas as regionais. */
export function listarPlanos(): PlanoDoSite[] {
  return [...dados.planos]
    .sort((a, b) => a.ordem - b.ordem)
    .map((plano) => {
      const composicoes = Object.values(plano.composicao) as Composicao[];
      const [primeira, ...outras] = composicoes;
      const comuns = (primeira?.servicos ?? []).filter((item) =>
        outras.every((c) => c.servicos.some((s) => s.servico === item.servico)),
      );
      return {
        id: plano.id,
        nome: plano.nome,
        descricao: plano.descricao,
        veiculo: plano.tipo_veiculo === "moto" ? "Para motos" : "Para carros",
        servicos: comuns.map((s) => {
          const nome = nomeDoServico.get(s.servico) ?? s.servico;
          return s.detalhe ? `${nome}: ${s.detalhe}` : nome;
        }),
      };
    });
}

export function listarRegionais() {
  return dados.regionais.map(({ id, nome, ufs }) => ({ id, nome, ufs }));
}
