import { createClient } from "@supabase/supabase-js";

export type SituacaoDaConexao =
  | { situacao: "conectado" }
  | { situacao: "sem_configuracao"; faltando: string[] }
  | { situacao: "falhou"; motivo: string };

type Ambiente = Record<string, string | undefined>;

const OBRIGATORIAS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
] as const;

/** Diz se o servidor alcança o Supabase com a chave secreta, sem revelar nenhum valor. */
export async function verificarConexao(ambiente: Ambiente): Promise<SituacaoDaConexao> {
  const faltando = OBRIGATORIAS.filter((nome) => !ambiente[nome]);
  const url = ambiente.NEXT_PUBLIC_SUPABASE_URL;
  const segredo = ambiente.SUPABASE_SECRET_KEY;
  if (faltando.length > 0 || !url || !segredo) return { situacao: "sem_configuracao", faltando };

  try {
    const supabase = createClient(url, segredo, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    // Só a chave secreta consegue listar usuários: prova o endereço e a chave de uma vez.
    const { error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1 });
    return error ? { situacao: "falhou", motivo: error.message } : { situacao: "conectado" };
  } catch (erro) {
    return { situacao: "falhou", motivo: erro instanceof Error ? erro.message : "erro desconhecido" };
  }
}
