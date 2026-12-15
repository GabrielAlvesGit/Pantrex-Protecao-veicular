import { describe, expect, it } from "vitest";
import { listarPendencias, pendenciaDe } from "@/application/pendencias";
import type { Etapa } from "@/domain/negociacao";

const hoje = "2026-12-15";
const negociacao = (etapa: Etapa, ...validades: (string | null)[]) => ({
  etapa,
  cotacoes: validades.map((valida_ate) => ({ status: valida_ate ? "ok" : "fora_da_tabela", valida_ate })),
});

describe("o que pede ação hoje", () => {
  it.each([
    ["sem cotação", negociacao("novo_lead"), "sem_cotacao"],
    ["cotada e não enviada", negociacao("cotacao", "2026-12-22"), "sem_envio"],
    ["vence hoje", negociacao("em_negociacao", "2026-12-15"), "vence_hoje"],
    ["vence em dois dias", negociacao("em_negociacao", "2026-12-17"), "vencendo"],
    ["vence em três dias", negociacao("em_negociacao", "2026-12-18"), null],
    ["venceu ontem", negociacao("em_negociacao", "2026-12-14"), "vencida"],
    ["fora da tabela", negociacao("cotacao", null), null],
    ["refeita: vale a última", negociacao("em_negociacao", "2026-12-22", "2026-12-01"), null],
  ])("%s", (_, n, esperado) => expect(pendenciaDe(n, hoje)).toBe(esperado));

  it("o mais urgente vem primeiro", () => {
    const lista = [negociacao("novo_lead"), negociacao("cotacao", "2026-12-22"), negociacao("em_negociacao", hoje)];
    expect(listarPendencias(lista, hoje).map((p) => p.motivo)).toEqual(["vence_hoje", "sem_envio", "sem_cotacao"]);
  });
});
