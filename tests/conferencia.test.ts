import { describe, expect, it } from "vitest";
import { comparar, conferirCasos, lerCasos, type Caso } from "@/application/conferencia";
import type { FontesDePreco } from "@/application/cotacao";
import { normalizar } from "@/domain/motor/basico";
import { casosOficiais, dados, veiculos } from "./apoio";

const fontes: FontesDePreco = {
  lerConfiguracao: async () => dados,
  lerVeiculosDaMarca: async (marca) => veiculos.filter((v) => normalizar(v.marca) === normalizar(marca)),
};
const casos = casosOficiais as Caso[];

describe("tela de conferência", () => {
  it("mostra os 10 casos oficiais batendo", async () => {
    const conferidos = await conferirCasos(fontes, casos);
    expect(conferidos).toHaveLength(10);
    expect(conferidos.filter((c) => !c.bate)).toEqual([]);
  });

  it("um centavo de diferença aparece com o campo e os dois valores", async () => {
    const alterado = structuredClone(casos[0]!);
    const planos = (alterado.esperado as { planos: { mensalidade_final_centavos: number }[] }).planos;
    planos[0]!.mensalidade_final_centavos += 1;
    const [conferido] = await conferirCasos(fontes, [alterado]);
    expect(conferido!.bate).toBe(false);
    expect(conferido!.diferencas).toEqual([{ campo: "planos.0.mensalidade_final_centavos", esperado: "27506", obtido: "27505" }]);
  });

  it("campo que falta de um lado não passa despercebido", () => {
    expect(comparar({ a: 1, b: null }, { a: 1 })).toEqual([{ campo: "b", esperado: "null", obtido: "(não veio)" }]);
    expect(comparar([1], [1, 2])).toEqual([{ campo: "1", esperado: "(não veio)", obtido: "2" }]);
    expect(comparar({ a: [] }, { a: {} })).toHaveLength(1);
  });

  it("caso sem resultado esperado só mostra o que o sistema calculou", async () => {
    const [conferido] = await conferirCasos(fontes, [{ entrada: casos[0]!.entrada }]);
    expect(conferido!.bate).toBeNull();
    expect(JSON.parse(conferido!.obtido)).toEqual(casos[0]!.esperado);
  });

  it("lê um caso, uma lista, só a entrada e o bloco inteiro do dados.json", () => {
    const um = casos[0]!;
    for (const [formato, quantos] of [[um, 1], [casos, 10], [um.entrada, 1], [{ casos }, 10], [{ casos_de_conferencia: { casos } }, 10]] as const) {
      const lido = lerCasos(JSON.stringify(formato));
      expect("casos" in lido && lido.casos).toHaveLength(quantos);
    }
  });

  it("explica o que está errado no que foi colado", () => {
    expect(lerCasos("{")).toHaveProperty("erro", expect.stringContaining("JSON válido"));
    expect(lerCasos("[]")).toHaveProperty("erro", "A lista está vazia.");
    expect(lerCasos("null")).toHaveProperty("erro", expect.stringContaining("Caso 1"));
    expect(lerCasos(JSON.stringify({ ...casos[0]!.entrada, valor_fipe_centavos: "7782900" }))).toHaveProperty("erro", expect.stringContaining("valor_fipe_centavos"));
    expect(lerCasos(JSON.stringify(Array(101).fill(casos[0])))).toHaveProperty("erro", expect.stringContaining("101"));
  });
});
