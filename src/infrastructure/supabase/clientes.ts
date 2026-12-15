import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { cookieOptions } from "./cookies";

function ambiente(nome: string, valor: string | undefined): string {
  if (!valor) throw new Error(`Falta a variável ${nome}`);
  return valor;
}

const url = () => ambiente("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);

/** Age em nome de quem está logado: as políticas do banco valem. É o cliente padrão. */
export async function clienteDaSessao() {
  const loja = await cookies();
  const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return createServerClient(url(), ambiente("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", chave), {
    cookieOptions,
    cookies: {
      getAll: () => loja.getAll(),
      setAll: (novos) => {
        try {
          for (const { name, value, options } of novos) loja.set(name, value, options);
        } catch {
          // Em Server Component não dá para gravar cookie: o proxy.ts já renova a sessão
        }
      },
    },
  });
}

/** Passa por cima das políticas. Só para gravar cotação, ler a proposta pelo link e criar usuário. */
export function clienteSecreto() {
  return createClient(url(), ambiente("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
