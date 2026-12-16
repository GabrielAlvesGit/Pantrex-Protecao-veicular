"use server";

import { conferirCasos, lerCasos, type CasoConferido } from "@/application/conferencia";
import { fontesDePreco } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";

export type Resposta = { erro?: string; casos?: CasoConferido[] };

export async function conferirColados(f: FormData): Promise<Resposta> {
  await exigirSessao("admin");
  const lido = lerCasos(String(f.get("json") ?? "").trim());
  if ("erro" in lido) return lido;
  try {
    return { casos: await conferirCasos(fontesDePreco, lido.casos) };
  } catch (e) {
    console.error(e);
    return { erro: "Não deu para ler as tabelas agora. Tente de novo." };
  }
}
