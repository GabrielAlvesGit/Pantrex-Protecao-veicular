import "server-only";
import { lerReais } from "@/lib/formato";

const ENDERECO = "https://fipe.parallelum.com.br/api/v2";
const UM_DIA = 86_400;

/** Só os caminhos que a tela usa: marcas, modelos, anos e valor. */
const CAMINHO = /^(cars|motorcycles|trucks)\/brands(\/\d+\/models(\/\d+\/years(\/\d{4,5}-\d)?)?)?$/;

export interface ItemFipe {
  code: string;
  name: string;
}

export interface VeiculoFipe {
  marca: string;
  modelo: string;
  ano_modelo: number;
  valor_centavos: number;
  referencia: string;
}

export const caminhoFipeValido = (caminho: string) => CAMINHO.test(caminho);

/** Guarda a resposta por um dia, porque a API tem limite de uso. Devolve null se ela recusar ou demorar. */
export async function consultarFipe(caminho: string): Promise<ItemFipe[] | VeiculoFipe | null> {
  try {
    const r = await fetch(`${ENDERECO}/${caminho}`, { next: { revalidate: UM_DIA }, signal: AbortSignal.timeout(8_000) });
    if (!r.ok) return null;
    const corpo = await r.json();
    if (Array.isArray(corpo)) return corpo as ItemFipe[];
    const valor = lerReais(String(corpo.price));
    if (valor === null) return null;
    return {
      marca: corpo.brand,
      modelo: corpo.model,
      // A FIPE usa 32000 para zero km
      ano_modelo: corpo.modelYear > 2100 ? new Date().getFullYear() : corpo.modelYear,
      valor_centavos: valor,
      referencia: corpo.referenceMonth,
    };
  } catch {
    return null;
  }
}
