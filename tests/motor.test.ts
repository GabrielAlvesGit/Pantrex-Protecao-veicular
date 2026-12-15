import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dataValida, dividirArredondando, normalizar, somarDias } from "@/domain/motor/basico";
import { cotar } from "@/domain/motor/cotar";
import { paraConferencia } from "@/domain/motor/conferencia";
import type { Configuracao, EntradaDaCotacao, MarcaDaLista, ResultadoOk, TabelaDePrecos } from "@/domain/tipos";
import { type Caso, casosDaAmostra, casosOficiais, dados, veiculos } from "./apoio";

const divergentes = (casos: Caso[]) =>
  casos
    .map((c) => ({ entrada: c.entrada, esperado: c.esperado, obtido: paraConferencia(cotar(c.entrada, dados, veiculos)) }))
    .filter((c) => JSON.stringify(ordenar(c.esperado)) !== JSON.stringify(ordenar(c.obtido)));

/** Compara pelo conteúdo, e não pela ordem em que os campos foram escritos. */
function ordenar(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(ordenar);
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, ordenar(x)]));
  return v;
}

describe("casos de conferência do dados.json", () => {
  it.each(casosOficiais.map((c) => [c.id, c.titulo, c] as const))("%s %s", (_id, _titulo, caso) => {
    expect(paraConferencia(cotar(caso.entrada, dados, veiculos))).toEqual(caso.esperado);
  });
});

describe("casos gerados pela calculadora de referência independente", () => {
  it(`amostra fixa com ${casosDaAmostra.length} casos`, () => {
    expect(casosDaAmostra.length).toBeGreaterThan(200);
    expect(divergentes(casosDaAmostra)).toEqual([]);
  });

  it.runIf(process.env.CASOS_EXTRAS)("arquivo de casos extras", () => {
    const extras = JSON.parse(readFileSync(process.env.CASOS_EXTRAS!, "utf8")) as Caso[];
    expect(extras.length).toBeGreaterThan(0);
    expect(divergentes(extras).slice(0, 3)).toEqual([]);
  });
});

describe("contas e textos", () => {
  it("R7 normaliza acento, caixa e pontuação", () => {
    expect(normalizar("VW - VolksWagen")).toBe("VWVOLKSWAGEN");
    expect(normalizar("Toro Freedom 2.0 16V")).toBe("TOROFREEDOM2016V");
    expect(normalizar("CITROËN")).toBe(normalizar("Citroen"));
    expect(normalizar(" Up! ")).toBe("UP");
  });

  it("R17 arredonda meio centavo para cima", () => {
    expect(dividirArredondando(2_580_150 * 700, 10_000)).toBe(180_611);
    expect(dividirArredondando(7_782_900 * 700, 10_000)).toBe(544_803);
    expect(dividirArredondando(26_467 * 90, 100)).toBe(23_820);
    expect(dividirArredondando(1, 2)).toBe(1);
  });

  it("R25 soma dias na virada do mês e do ano", () => {
    expect(somarDias("2026-09-25", 7)).toBe("2026-10-02");
    expect(somarDias("2026-12-28", 7)).toBe("2027-01-04");
    expect(dataValida("2026-02-30")).toBe(false);
    expect(dataValida("14/12/2026")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Situações que as tabelas de hoje não têm, mas o administrador pode criar
// ---------------------------------------------------------------------------
describe("regras com configuração montada à mão", () => {
  const config = (): Configuracao => ({
    regionais: [
      { id: "a", nome: "A", ufs: ["SP"] },
      { id: "b", nome: "B", ufs: ["BA"] },
    ],
    bases: [
      { id: "duas", nome: "Duas", publico: "interno", regionais: ["a", "b"] },
      { id: "so-a", nome: "Só A", publico: "interno", regionais: ["a"] },
    ],
    categorias: [
      { id: "carro", nome: "Carro", tipo_veiculo: "carro", desempate: 4 },
      { id: "importado", nome: "Importado", tipo_veiculo: "carro", desempate: 3 },
    ],
    servicos: [{ id: "guincho", nome: "Guincho", tipo: "assistencia" }],
    adicionais: [
      { id: "x", nome: "X", preco_centavos: 999, conflita_com: ["y"] },
      { id: "y", nome: "Y", preco_centavos: 500, conflita_com: [] },
      { id: "z", nome: "Z", preco_centavos: 700, conflita_com: [] },
    ],
    planos: [
      {
        id: "p", nome: "P", descricao: "", tipo_veiculo: "carro", ordem: 2, regionais: ["a"],
        composicao: {
          a: {
            servicos: [{ servico: "guincho", detalhe: "200km" }, { servico: "guincho" }],
            adicionais: [
              { adicional: "x", preco_centavos: 1000 },
              { adicional: "y", preco_centavos: 500 },
            ],
          },
        },
      },
      { id: "so-b", nome: "Só B", descricao: "", tipo_veiculo: "carro", ordem: 1, regionais: ["b"], composicao: {} },
    ],
    tabelas: [
      tabela("velha", "2026-01-01", null, 100),
      tabela("nova", "2026-06-01", null, 200),
      { ...tabela("b", "2026-01-01", null, 100), regional: "b" },
    ],
  });

  function tabela(id: string, de: string, ate: string | null, mensalidade: number): TabelaDePrecos {
    return {
      id, regional: "a", nome: id, vigente_de: de, vigente_ate: ate, adesao_padrao_centavos: 24_999, lista_de_veiculos: "l",
      faixas: [
        {
          categoria: "carro", fipe_de_centavos: 0, fipe_ate_centavos: 1000, adesao_centavos: 0, cobra_rastreador: true,
          participacao: { tipo: "fixa", centavos: 5 }, mensalidades: { p: mensalidade, "so-b": 50 },
        },
        {
          categoria: "carro", fipe_de_centavos: 2001, fipe_ate_centavos: 3000, adesao_centavos: null, cobra_rastreador: false,
          participacao: { tipo: "percentual", bps: 700 }, mensalidades: {},
        },
        {
          categoria: "importado", fipe_de_centavos: 0, fipe_ate_centavos: 3000, adesao_centavos: null, cobra_rastreador: false,
          participacao: { tipo: "percentual", bps: 700 }, mensalidades: { p: 900 },
        },
      ],
    };
  }

  const marca = (m: Partial<MarcaDaLista>): MarcaDaLista => ({
    lista: "l", categoria: "carro", marca: "M", ano_minimo: null, familias: [], versoes: [], ...m,
  });
  const lista = [marca({ familias: ["GOL"] }), marca({ categoria: "importado", familias: ["GOLF"] })];
  const base: EntradaDaCotacao = {
    data: "2026-07-01", base: "duas", uf: "sp", tipo: "carro", marca: "m", modelo: "Gol 1.0", valor_fipe_centavos: 500,
  };
  const rodar = (e: Partial<EntradaDaCotacao> = {}, c = config(), l = lista) => cotar({ ...base, ...e }, c, l);

  it("R2 base com uma regional só dispensa o estado", () => {
    expect(rodar({ base: "so-a", uf: null })).toMatchObject({ status: "ok", regional: "a" });
    expect(rodar({ uf: " " })).toEqual({ status: "erro", codigo: "uf_obrigatoria" });
  });

  it("R3 base que não atende a regional do estado", () => {
    expect(rodar({ base: "so-a", uf: "BA" })).toEqual({ status: "erro", codigo: "regional_fora_da_base" });
  });

  it("R4 com duas tabelas vigentes, vale a que começou por último", () => {
    expect(rodar()).toMatchObject({ tabela: "nova" });
    expect(rodar({ data: "2026-05-31" })).toMatchObject({ tabela: "velha" });
    expect(rodar({ data: "2026-06-01" })).toMatchObject({ tabela: "nova" });
  });

  it("R8 a família mais longa vence, mesmo em categoria com desempate pior", () => {
    expect(rodar({ modelo: "Golf 2.0" })).toMatchObject({ categoria: "importado" });
    const invertida = [marca({ familias: ["GOLF"] }), marca({ categoria: "importado", familias: ["GOL"] })];
    expect(rodar({ modelo: "Golf 2.0" }, config(), invertida)).toMatchObject({ categoria: "carro" });
  });

  it("R8 marca parecida não serve, e modelo vazio não acha nada", () => {
    expect(rodar({ marca: "M2" })).toMatchObject({ motivo: "nao_coberto", categoria: null });
    expect(rodar({ modelo: " - " })).toMatchObject({ motivo: "nao_coberto" });
  });

  it("R9 sem ano informado, não confere o ano mínimo", () => {
    const comAno = [marca({ familias: ["GOL"], ano_minimo: 2000 })];
    expect(rodar({ ano_modelo: 1999 }, config(), comAno)).toMatchObject({ motivo: "ano_nao_coberto", cobre_desde: 2000 });
    expect(rodar({ ano_modelo: 2000 }, config(), comAno)).toMatchObject({ status: "ok" });
    expect(rodar({ ano_modelo: null }, config(), comAno)).toMatchObject({ status: "ok" });
  });

  it("R11 o teto acompanha a faixa editada", () => {
    expect(rodar({ valor_fipe_centavos: 3001 })).toMatchObject({ motivo: "acima_do_teto", teto_centavos: 3000 });
  });

  it("R12 e R13 plano fora da regional não aparece, e faixa sem plano é erro", () => {
    expect((rodar() as ResultadoOk).planos.map((p) => p.plano)).toEqual(["p"]);
    expect(rodar({ valor_fipe_centavos: 2500 })).toEqual({ status: "erro", codigo: "sem_plano_na_faixa" });
    expect(rodar({ valor_fipe_centavos: 1500 })).toEqual({ status: "erro", codigo: "sem_plano_na_faixa" });
    expect(rodar({ plano: "so-b" })).toEqual({ status: "erro", codigo: "plano_indisponivel" });
  });

  it("R14 e R16 adesão da faixa vale mesmo sendo zero, e o rastreador é informado", () => {
    expect(rodar()).toMatchObject({ adesao_final_centavos: 0, cobra_rastreador: true });
    expect(rodar({ modelo: "Golf" })).toMatchObject({ adesao_final_centavos: 24_999 });
  });

  it("R18 o serviço mostra o detalhe", () => {
    expect((rodar() as ResultadoOk).planos[0]?.servicos).toEqual(["Guincho — 200km", "Guincho"]);
  });

  it("R19 e R20 vale o preço da composição, e adicional de fora é ignorado", () => {
    const r = rodar({ adicionais: { p: ["x", "z", "x"] }, plano: "p" }) as ResultadoOk;
    expect(r.planos[0]).toMatchObject({ adicionais_centavos: 1000, mensalidade_original_centavos: 200, mensalidade_final_centavos: 1200 });
  });

  it("R21 adicionais que se excluem não vão juntos, seja quem for que aponte o outro", () => {
    expect(rodar({ adicionais: { p: ["y", "x"] } })).toEqual({ status: "erro", codigo: "adicionais_conflitantes" });
    expect(rodar({ adicionais: { p: ["x", "z"] } })).toMatchObject({ status: "ok" });
  });

  it("R22 o cupom não mexe na adesão nem na participação, e só aceita 5, 10 ou 15", () => {
    const r = rodar({ cupom_pct: 15, modelo: "Golf", plano: "p" }) as ResultadoOk;
    expect(r.planos[0]).toMatchObject({ mensalidade_final_centavos: 765, adesao_final_centavos: 24_999 });
    expect(r.participacao.valor_centavos).toBe(35);
    for (const cupom_pct of [0, 7, 100, -5]) expect(rodar({ cupom_pct })).toMatchObject({ codigo: "entrada_invalida" });
  });

  it("R23 adesão combinada aceita zero, e a da cotação é a do plano escolhido", () => {
    const golf = { modelo: "Golf", adesoes: { p: 0 } };
    expect(rodar({ ...golf, plano: "p" })).toMatchObject({ adesao_final_centavos: 0 });
    expect(rodar(golf)).toMatchObject({ adesao_final_centavos: 24_999 });
    expect(rodar({ adesoes: { p: -1 } })).toMatchObject({ codigo: "entrada_invalida" });
  });

  it("recusa entrada malformada", () => {
    expect(rodar({ data: "2026-13-01" })).toMatchObject({ codigo: "entrada_invalida" });
    expect(rodar({ valor_fipe_centavos: 10.5 })).toMatchObject({ codigo: "entrada_invalida" });
    expect(rodar({ tipo: "barco" as never })).toMatchObject({ codigo: "entrada_invalida" });
  });
});
