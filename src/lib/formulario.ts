import { z } from "zod";

// Se alguma regra ficar sem mensagem própria, pelo menos ela sai em português
z.config(z.locales.pt());

/** O que toda Server Action de formulário devolve. */
export interface Retorno {
  /** Mensagem por campo */
  erros?: Record<string, string>;
  /** Mensagem geral */
  erro?: string;
  ok?: string;
  /** Deu certo: a próxima tela, e a que abre se a pessoa voltar no navegador */
  seguir?: { para: string; voltar: string };
}

/** Confere os dados e, se algo não passar, devolve a primeira mensagem de cada campo. */
export function validar<T extends z.ZodType>(
  regra: T,
  dados: unknown,
): { dados: z.infer<T>; erros?: undefined } | { dados?: undefined; erros: Record<string, string> } {
  const r = regra.safeParse(dados);
  if (r.success) return { dados: r.data };
  const erros: Record<string, string> = {};
  for (const { path, message } of r.error.issues) erros[path.join(".") || "geral"] ??= message;
  return { erros };
}
