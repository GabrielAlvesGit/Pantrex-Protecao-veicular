import type { Categoria, MarcaDaLista, TipoDeVeiculo } from "../tipos";
import { normalizar } from "./basico";

/** R5: caminhão não consulta lista. */
export const CATEGORIAS_DO_TIPO: Record<TipoDeVeiculo, readonly string[]> = {
  carro: ["carro", "importado", "caminhonete_especial", "van"],
  moto: ["moto"],
  caminhao: ["caminhao"],
};

interface Candidato {
  marca: MarcaDaLista;
  exata: boolean;
  tamanho: number;
  desempate: number;
}

/**
 * R8: versão igual vence qualquer família; entre famílias, vence a mais longa;
 * empate entre categorias vai para a de menor desempate.
 */
export function acharNaLista(
  veiculos: MarcaDaLista[],
  categorias: Categoria[],
  busca: { lista: string; tipo: TipoDeVeiculo; marca: string; modelo: string },
): MarcaDaLista | null {
  const marcaBuscada = normalizar(busca.marca);
  const modeloBuscado = normalizar(busca.modelo);
  if (!marcaBuscada || !modeloBuscado) return null;

  const desempates = new Map(categorias.map((c) => [c.id, c.desempate]));
  let melhor: Candidato | null = null;

  for (const marca of veiculos) {
    if (marca.lista !== busca.lista || !CATEGORIAS_DO_TIPO[busca.tipo].includes(marca.categoria)) continue;
    if (normalizar(marca.marca) !== marcaBuscada) continue;

    const exata = marca.versoes.some((v) => normalizar(v) === modeloBuscado);
    const tamanho = exata
      ? modeloBuscado.length
      : Math.max(
          0,
          ...marca.familias.map(normalizar).filter((f) => f && modeloBuscado.startsWith(f)).map((f) => f.length),
        );
    if (tamanho === 0) continue;

    const candidato = { marca, exata, tamanho, desempate: desempates.get(marca.categoria) ?? Infinity };
    if (!melhor || vence(candidato, melhor)) melhor = candidato;
  }
  return melhor?.marca ?? null;
}

function vence(a: Candidato, b: Candidato): boolean {
  if (a.exata !== b.exata) return a.exata;
  if (a.tamanho !== b.tamanho) return a.tamanho > b.tamanho;
  return a.desempate < b.desempate;
}
