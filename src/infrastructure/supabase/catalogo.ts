import "server-only";
import { unstable_cache } from "next/cache";
import type { Configuracao } from "@/domain/tipos";
import { clienteSecreto } from "./clientes";

/** O que o site público mostra. Guardado em cache até o administrador salvar algo em Configuração. */
const lerDoBanco = unstable_cache(
  async () => {
    const { data, error } = await clienteSecreto().rpc("ler_configuracao");
    if (error) throw new Error(`banco: ${error.message}`);
    const { planos, servicos, regionais, tabelas } = data as Configuracao;
    const comPreco = new Set(tabelas.flatMap((t) => t.faixas.flatMap((f) => Object.keys(f.mensalidades))));

    return {
      regionais,
      planos: planos
        .filter((p) => comPreco.has(p.id))
        .map(({ id, nome, descricao, tipo_veiculo, composicao }) => {
          // Só o que o plano inclui em todas as regionais: o site não promete o que vale em uma só
          const [primeira, ...outras] = Object.values(composicao);
          const comuns = (primeira?.servicos ?? []).filter((s) => outras.every((c) => c.servicos.some((x) => x.servico === s.servico)));
          return {
            id,
            nome,
            descricao,
            veiculo: { moto: "Para motos", caminhao: "Para caminhões" }[tipo_veiculo] ?? "Para carros",
            servicos: comuns.map(({ servico, detalhe }) => {
              const nomeDoServico = servicos.find((s) => s.id === servico)?.nome ?? servico;
              return detalhe ? `${nomeDoServico}: ${detalhe}` : nomeDoServico;
            }),
          };
        }),
    };
  },
  ["catalogo"],
  { tags: ["catalogo"], revalidate: 3600 },
);

export const listarPlanos = async () => (await lerDoBanco()).planos;
export const listarRegionais = async () => (await lerDoBanco()).regionais;
