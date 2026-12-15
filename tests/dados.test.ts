import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { verificarConexao } from "@/infrastructure/supabase/conexao";

interface Marca {
  familias: string[];
  versoes: string[];
}

const dados = JSON.parse(readFileSync(new URL("../data/dados.json", import.meta.url), "utf8"));

describe("dados.json", () => {
  it("traz o pacote completo que o manual promete", () => {
    const listas = Object.values(dados.listas_de_veiculos) as Record<string, Marca[]>[];
    const nomes = listas
      .flatMap((lista) => Object.values(lista).flat())
      .reduce((soma, marca) => soma + marca.familias.length + marca.versoes.length, 0);

    expect({
      regionais: dados.regionais.length,
      bases: dados.bases.length,
      categorias: dados.categorias.length,
      servicos: dados.servicos.length,
      adicionais: dados.adicionais.length,
      planos: dados.planos.length,
      tabelas: dados.tabelas.length,
      faixas: dados.tabelas.flatMap((t: { faixas: unknown[] }) => t.faixas).length,
      nomes,
      casos: dados.casos_de_conferencia.casos.length,
    }).toEqual({
      regionais: 5, bases: 8, categorias: 6, servicos: 26, adicionais: 5,
      planos: 3, tabelas: 6, faixas: 298, nomes: 16092, casos: 10,
    });
  });
});

describe("verificarConexao", () => {
  it("diz quais variáveis faltam, sem tentar conectar", async () => {
    expect(await verificarConexao({ NEXT_PUBLIC_SUPABASE_URL: "https://exemplo.supabase.co" })).toEqual({
      situacao: "sem_configuracao",
      faltando: ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY"],
    });
  });
});
