import { describe, expect, it } from "vitest";
import { calcularCotacao, gerarCotacao, montarEntrada, resumoDosPrecos, type PedidoDeGravacao } from "@/application/cotacao";
import type { Ajustes, Negociacao } from "@/domain/negociacao";
import { casosOficiais, dados, veiculos } from "./apoio";

/** R26: o que acontece com o que já foi cotado quando o administrador muda um valor. Não usa o banco. */
describe("mudar valores depois de cotar", () => {
  const caso = casosOficiais.find((c) => c.id === "P07")!.entrada;
  const negociacao = { ...caso, id: "n1", cliente_nome: "Cliente", placa: null } as unknown as Negociacao;
  const ajustes: Ajustes = { data: caso.data, base: caso.base, plano: caso.plano ?? null, adicionais: caso.adicionais ?? {}, adesoes: {}, cupom_pct: null };

  const preparar = () => {
    const config = structuredClone(dados);
    const gravadas: string[] = [];
    const fontes = { lerConfiguracao: async () => config, lerVeiculosDaMarca: async () => veiculos };
    const ver = async () => (await calcularCotacao(fontes, montarEntrada(negociacao, ajustes))).resultado;
    const gerar = (resumoVisto: string) =>
      gerarCotacao(
        // O banco guarda o retrato como texto JSON: aqui também, para nada ficar ligado à configuração
        { fontes, sortearToken: () => "t", gravador: { gravar: async (p) => ({ id: "c", numero: gravadas.push(JSON.stringify(p)), token: "t" }) } },
        { negociacao, ajustes, chave: "k", resumoVisto, autor: { id: "v", nome: "Rafael", whatsapp: "11900000000" } },
      );
    const gravada = (i: number) => JSON.parse(gravadas[i]!) as PedidoDeGravacao;
    const essencial = (i: number) => {
      const r = gravada(i).retrato.resultado;
      if (r.status !== "ok") throw new Error(r.status);
      return r.planos.find((p) => p.plano === "essencial")!;
    };
    /** Sobe R$ 10,00 em toda mensalidade e muda o nome de um serviço */
    const reajustar = () => {
      for (const t of config.tabelas) for (const f of t.faixas) for (const plano of Object.keys(f.mensalidades)) f.mensalidades[plano]! += 1000;
      for (const s of config.servicos) s.nome += " (novo)";
    };
    return { ver, gerar, gravada, essencial, reajustar, total: () => gravadas.length };
  };

  it("a cotação antiga fica igual, e a nova sai com o valor novo", async () => {
    const { ver, gerar, gravada, essencial, reajustar } = preparar();
    await gerar(resumoDosPrecos(await ver()));
    const antes = gravada(0);
    expect(essencial(0).mensalidade_final_centavos).toBe(26094);

    reajustar();
    await gerar(resumoDosPrecos(await ver()));

    expect(gravada(0)).toEqual(antes);
    expect(essencial(0).servicos.join()).not.toContain("(novo)");
    expect(essencial(1).mensalidade_final_centavos).toBe(27094);
    expect(essencial(1).servicos.join()).toContain("(novo)");
  });

  it("se o valor muda com a tela aberta, avisa e não grava", async () => {
    const { ver, gerar, reajustar, total } = preparar();
    const visto = resumoDosPrecos(await ver());
    reajustar();
    expect((await gerar(visto)).situacao).toBe("preco_mudou");
    expect(total()).toBe(0);
  });
});
