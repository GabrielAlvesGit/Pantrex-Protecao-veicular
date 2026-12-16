import { describe, expect, it } from "vitest";
import { regraDaTabela } from "@/application/configuracao";
import { conferirTabela, proximaFaixa } from "@/domain/tabela";
import type { Faixa, TabelaDePrecos } from "@/domain/tipos";
import { dataBr, emJson, reais } from "@/lib/formato";
import { dados } from "./apoio";

const textos = { reais, data: dataBr };
const faixa = (de: number, ate: number, mais: Partial<Faixa> = {}): Faixa => ({
  categoria: "carro", fipe_de_centavos: de, fipe_ate_centavos: ate, adesao_centavos: null,
  participacao: { tipo: "fixa", centavos: 1 }, cobra_rastreador: false, mensalidades: { essencial: 1 }, ...mais,
});
const tabela = (faixas: Faixa[], mais: Partial<TabelaDePrecos> = {}): TabelaDePrecos => ({
  id: "nova", regional: "sudeste", nome: "Nova", vigente_de: "2020-01-01", vigente_ate: "2020-12-31",
  adesao_padrao_centavos: 1, lista_de_veiculos: "x", faixas, ...mais,
});
const conferir = (t: TabelaDePrecos) => conferirTabela(t, dados, textos);

describe("conferência da tabela de preços", () => {
  it("as seis tabelas reais passam sem erro", () => {
    for (const t of dados.tabelas) expect(conferir(t).erros, t.id).toEqual([]);
  });

  it("valor mal digitado é recusado, e não vira campo em branco", () => {
    const enviar = (f: Partial<Faixa>) => regraDaTabela.safeParse(JSON.parse(emJson(tabela([faixa(0, 100, f)])))).success;
    expect(enviar({})).toBe(true);
    expect(enviar({ adesao_centavos: null })).toBe(true);
    expect(enviar({ adesao_centavos: NaN })).toBe(false);
    expect(enviar({ mensalidades: { essencial: NaN } })).toBe(false);
    expect(enviar({ participacao: { tipo: "percentual", bps: NaN } })).toBe(false);
  });

  it("faixas encostadas não geram aviso", () => {
    expect(conferir(tabela([faixa(0, 100), faixa(101, 200)]))).toEqual({ erros: [], avisos: [] });
  });

  it("sobreposição de um centavo impede de salvar, em qualquer ordem", () => {
    expect(conferir(tabela([faixa(0, 100), faixa(100, 200)])).erros).toHaveLength(1);
    expect(conferir(tabela([faixa(100, 200), faixa(0, 100)])).erros).toHaveLength(1);
  });

  it("categorias diferentes não se sobrepõem", () => {
    expect(conferir(tabela([faixa(0, 100), faixa(0, 100, { categoria: "moto" })])).erros).toEqual([]);
  });

  it("buraco e faixa sem preço avisam, mas deixam salvar", () => {
    const r = conferir(tabela([faixa(0, 100), faixa(300, 400, { mensalidades: {} })]));
    expect(r.erros).toEqual([]);
    expect(r.avisos.join(" ")).toContain("de R$ 1,01 a R$ 2,99 não há preço");
    expect(r.avisos).toHaveLength(2);
  });

  it("faixa ou vigência invertida e tabela vazia impedem de salvar", () => {
    expect(conferir(tabela([faixa(200, 100)])).erros).toHaveLength(1);
    expect(conferir(tabela([faixa(0, 1)], { vigente_ate: "2019-01-01" })).erros).toHaveLength(1);
    expect(conferir(tabela([])).erros).toHaveLength(1);
  });

  it("vigência cruzada diz qual tabela vale; mesmo começo impede", () => {
    const cruzada = conferir(tabela([faixa(0, 1)], { vigente_de: "2026-10-01", vigente_ate: null }));
    expect(cruzada.erros).toEqual([]);
    expect(cruzada.avisos).toHaveLength(1);
    expect(cruzada.avisos[0]).toContain("o sistema usa esta,");
    expect(conferir(tabela([faixa(0, 1)], { vigente_de: "2026-09-29", vigente_ate: null })).avisos.join()).toContain("o sistema usa a outra,");
    expect(conferir(tabela([faixa(0, 1)], { vigente_de: "2026-09-30", vigente_ate: null })).erros).toHaveLength(1);
  });

  it("a próxima faixa encosta na última", () => {
    const faixas = [faixa(101, 200), faixa(0, 100)];
    const nova = proximaFaixa(faixas, "carro");
    expect(nova.fipe_de_centavos).toBe(201);
    expect(conferir(tabela([...faixas, nova]))).toEqual({ erros: [], avisos: [] });
    expect(proximaFaixa([], "van").fipe_de_centavos).toBe(0);
  });
});
