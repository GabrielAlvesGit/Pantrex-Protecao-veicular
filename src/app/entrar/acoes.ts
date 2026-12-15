"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { contarAcesso, ipDe } from "@/infrastructure/supabase/bloqueio";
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

const bloqueado = (segundos: number): Retorno => ({
  erro: `Muitas senhas erradas seguidas. Espere ${Math.ceil(segundos / 60)} min e tente de novo.`,
});

export async function entrar(_: Retorno, formulario: FormData): Promise<Retorno> {
  const { dados, erros } = validar(regra, Object.fromEntries(formulario));
  if (erros) return { erros };

  const ip = ipDe(await headers());
  // Conta antes de conferir a senha: muitas tentativas ao mesmo tempo não passam juntas pelo limite
  const espera = await contarAcesso("senhas", ip);
  if (espera) return bloqueado(espera);

  const banco = await clienteDaSessao();
  const { data, error } = await banco.auth.signInWithPassword({ email: dados.email, password: dados.senha });
  if (error) {
    if (error.code === "invalid_credentials") return { erro: "E-mail ou senha não conferem. Confira e tente de novo." };
    if (error.status === 429) return { erro: "Muitas tentativas seguidas. Espere um minuto e tente de novo." };
    return { erro: "Não deu para entrar agora. Confira a sua internet e tente de novo." };
  }
  await contarAcesso("senhas", ip, -1);
  const { data: perfil } = await banco.from("perfis").select("ativo").eq("id", data.user.id).maybeSingle();
  if (!perfil?.ativo) {
    await banco.auth.signOut({ scope: "local" });
    return { erro: "Este acesso está desativado. Fale com o administrador." };
  }
  // Um login por vez. O banco já recusa a sessão antiga; aqui ela também perde a renovação
  await banco.auth.signOut({ scope: "others" });
  redirect(destinoSeguro(dados.volta));
}

export async function sair() {
  const banco = await clienteDaSessao();
  await banco.auth.signOut({ scope: "local" });
  redirect("/entrar");
}
