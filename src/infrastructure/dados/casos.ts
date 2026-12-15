import "server-only";
import type { Caso } from "@/application/conferencia";
import dados from "../../../data/dados.json";

/** Os 10 casos que vieram com o teste, com o resultado esperado. */
export const casosOficiais = dados.casos_de_conferencia.casos as unknown as Caso[];
