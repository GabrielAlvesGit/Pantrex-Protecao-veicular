import { readFileSync } from "node:fs";
import type { Configuracao, EntradaDaCotacao, MarcaDaLista, ResultadoDaCotacao } from "@/domain/tipos";

export interface Caso {
  id?: string;
  titulo?: string;
  entrada: EntradaDaCotacao;
  esperado: ResultadoDaCotacao;
}

type MarcaNoArquivo = Omit<MarcaDaLista, "lista" | "categoria">;

const ler = (caminho: string) => JSON.parse(readFileSync(new URL(caminho, import.meta.url), "utf8"));

export const dados = ler("../data/dados.json") as Configuracao & {
  listas_de_veiculos: Record<string, Record<string, MarcaNoArquivo[]>>;
  casos_de_conferencia: { casos: Caso[] };
};

export const veiculos: MarcaDaLista[] = Object.entries(dados.listas_de_veiculos).flatMap(([lista, categorias]) =>
  Object.entries(categorias).flatMap(([categoria, marcas]) => marcas.map((m) => ({ lista, categoria, ...m }))),
);

export const casosOficiais = dados.casos_de_conferencia.casos;
export const casosDaAmostra = ler("./casos-amostra.json") as Caso[];
