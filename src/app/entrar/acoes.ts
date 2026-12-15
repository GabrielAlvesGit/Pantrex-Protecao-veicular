"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { clienteDaSessao } from "@/infrastructure/supabase/clientes";
import { validar, type Retorno } from "@/lib/formulario";

const regra = z.object({
  email: z.string().trim().pipe(z.email("Digite um e-mail, como nome@empresa.com.br.")),
  senha: z.string().min(1, "Digite a sua senha."),
  volta: z.string().optional(),
});

/** Só volta para dentro do painel: nunca para outro site. Confere o endereço já normalizado, sem ".." nem "//". */
function destinoSeguro(volta = ""): string {
  const interno = "http://pantrex.invalid";
  if (!URL.canParse(volta, interno)) return "/painel";
  const { origin, pathname, search } = new URL(volta, interno);
  return origin === interno && /^\/painel(\/[\w-]+)*$/.test(pathname) ? pathname + search : "/painel";
}

export async function entrar(_: Retorno, formulario: FormData): Promise<Retorno> {
  const { dados, erros } = validar(regra, Object.fromEntries(formulario));
  if (erros) return { erros };

  const banco = await clienteDaSessao();
  const { data, error } = await banco.auth.signInWithPassword({ email: dados.email, password: dados.senha });
  if (error) {
    if (error.code === "invalid_credentials") return { erro: "E-mail ou senha não conferem. Confira e tente de novo." };
    if (error.status === 429) return { erro: "Muitas tentativas seguidas. Espere um minuto e tente de novo." };
    return { erro: "Não deu para entrar agora. Confira a sua internet e tente de novo." };
  }
  const { data: perfil } = await banco.from("perfis").select("ativo").eq("id", data.user.id).maybeSingle();
  if (!perfil?.ativo) {
    await banco.auth.signOut({ scope: "local" });
    return { erro: "Este acesso está desativado. Fale com o administrador." };
  }
  redirect(destinoSeguro(dados.volta));
}

export async function sair() {
  const banco = await clienteDaSessao();
  await banco.auth.signOut({ scope: "local" });
  redirect("/entrar");
}
