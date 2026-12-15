import { z } from "zod";
import { cotar } from "@/domain/motor/cotar";
import { paraConferencia } from "@/domain/motor/conferencia";
import type { EntradaDaCotacao } from "@/domain/tipos";
import type { FontesDePreco } from "./cotacao";

export const MAXIMO_DE_CASOS = 100;

const texto = z.string().max(200);
const regraDaEntrada = z.object({
  data: texto,
  base: texto,
  uf: texto.nullish(),
  tipo: texto,
  marca: texto,
  modelo: texto,
  ano_modelo: z.number().nullish(),
  valor_fipe_centavos: z.number(),
  plano: texto.nullish(),
  adicionais: z.record(z.string(), z.array(texto)).nullish(),
  adesoes: z.record(z.string(), z.number()).nullish(),
  cupom_pct: z.number().nullish(),
});

const regraDoCaso = z.object({
  id: texto.optional(),
  titulo: texto.optional(),
  entrada: regraDaEntrada,
  esperado: z.unknown().optional(),
});

export type Caso = z.infer<typeof regraDoCaso>;

export interface Diferenca {
  campo: string;
  esperado: string;
  obtido: string;
}

export interface CasoConferido {
  id: string;
  titulo: string;
  /** null quando o caso veio sem o resultado esperado */
  bate: boolean | null;
  diferencas: Diferenca[];
  obtido: string;
}

/** Aceita um caso, uma lista deles, só a entrada, ou o bloco casos_de_conferencia inteiro. */
export function lerCasos(json: string): { casos: Caso[] } | { erro: string } {
  let lido: unknown;
  try {
    lido = JSON.parse(json);
  } catch {
    return { erro: "Isso não é um JSON válido. Confira se copiou do começo ao fim, com as chaves." };
  }
  const bloco = lido as { casos?: unknown; casos_de_conferencia?: { casos?: unknown } } | null;
  const itens = [bloco?.casos_de_conferencia?.casos ?? bloco?.casos ?? lido].flat();
  if (itens.length === 0) return { erro: "A lista está vazia." };
  if (itens.length > MAXIMO_DE_CASOS) return { erro: `Confira até ${MAXIMO_DE_CASOS} casos por vez. Aqui há ${itens.length}.` };

  const casos: Caso[] = [];
  for (const [i, item] of itens.entries()) {
    const soEntrada = item !== null && typeof item === "object" && !("entrada" in item);
    const { data, error } = regraDoCaso.safeParse(soEntrada ? { entrada: item } : item);
    if (error) {
      const campo = error.issues[0]?.path.filter((p) => p !== "entrada").join(".");
      return { erro: `Caso ${i + 1}: ${campo ? `o campo “${campo}” está faltando ou tem o tipo errado` : "não parece um caso de cotação"}.` };
    }
    casos.push(data);
  }
  return { casos };
}

/** Roda os casos no mesmo motor e com as mesmas tabelas da cotação de verdade. */
export async function conferirCasos(fontes: FontesDePreco, casos: Caso[]): Promise<CasoConferido[]> {
  const marcas = [...new Set(casos.map((c) => c.entrada.marca))];
  const [config, ...veiculos] = await Promise.all([fontes.lerConfiguracao(), ...marcas.map((m) => fontes.lerVeiculosDaMarca(m))]);

  return casos.map((caso, i) => {
    const daMarca = veiculos[marcas.indexOf(caso.entrada.marca)] ?? [];
    const obtido = paraConferencia(cotar(caso.entrada as EntradaDaCotacao, config, daMarca));
    const diferencas = caso.esperado === undefined ? [] : comparar(caso.esperado, obtido);
    return {
      id: caso.id ?? String(i + 1),
      titulo: caso.titulo ?? [caso.entrada.marca, caso.entrada.modelo, caso.entrada.uf].filter(Boolean).join(", "),
      bate: caso.esperado === undefined ? null : diferencas.length === 0,
      diferencas,
      obtido: JSON.stringify(obtido, null, 2),
    };
  });
}

/** Cada campo que não é igual, com o caminho dele. Campo que só existe de um lado também conta. */
export function comparar(esperado: unknown, obtido: unknown, campo = ""): Diferenca[] {
  if (esperado && obtido && typeof esperado === "object" && typeof obtido === "object" && Array.isArray(esperado) === Array.isArray(obtido)) {
    const [a, b] = [esperado, obtido] as Record<string, unknown>[];
    return [...new Set([...Object.keys(a!), ...Object.keys(b!)])].flatMap((k) => comparar(a![k], b![k], campo ? `${campo}.${k}` : k));
  }
  if (Object.is(esperado, obtido)) return [];
  const mostrar = (v: unknown) => (v === undefined ? "(não veio)" : JSON.stringify(v));
  return [{ campo: campo || "resultado", esperado: mostrar(esperado), obtido: mostrar(obtido) }];
}
