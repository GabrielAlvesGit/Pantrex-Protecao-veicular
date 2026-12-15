import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { clienteDaSessao } from "./clientes";

export interface Perfil {
  id: string;
  nome: string;
  email: string;
  whatsapp: string;
  papel: "admin" | "vendedor";
  base_id: string;
  ativo: boolean;
}

/**
 * Quem está logado, ou null. O papel vem da tabela perfis, a cada requisição.
 * O banco só devolve o perfil para a sessão mais nova da conta e até 3 dias depois do login.
 */
export const obterSessao = cache(async (): Promise<Perfil | null> => {
  const banco = await clienteDaSessao();
  const { data } = await banco.auth.getUser();
  if (!data.user) return null;
  const { data: perfil } = await banco.from("perfis").select("*").eq("id", data.user.id).maybeSingle<Perfil>();
  return perfil?.ativo ? perfil : null;
});

/** Toda página interna e toda Server Action começa por aqui. */
export async function exigirSessao(papel?: "admin"): Promise<Perfil> {
  const perfil = await obterSessao();
  if (!perfil) redirect("/entrar?motivo=sessao");
  if (papel === "admin" && perfil.papel !== "admin") redirect("/painel?aviso=so-administrador");
  return perfil;
}
