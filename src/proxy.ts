import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions } from "@/infrastructure/supabase/cookies";

/**
 * Renova a sessão e manda quem não entrou para o login. É só a primeira porta:
 * cada página e cada ação confere a sessão de novo, e o banco confere uma terceira vez.
 */
export async function proxy(pedido: NextRequest) {
  let resposta = NextResponse.next({ request: pedido });
  const banco = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookieOptions,
      cookies: {
        getAll: () => pedido.cookies.getAll(),
        setAll: (novos) => {
          for (const { name, value } of novos) pedido.cookies.set(name, value);
          resposta = NextResponse.next({ request: pedido });
          for (const { name, value, options } of novos) resposta.cookies.set(name, value, options);
        },
      },
    },
  );
  const { data } = await banco.auth.getUser();
  if (data.user) return resposta;

  const destino = pedido.nextUrl.clone();
  destino.pathname = "/entrar";
  destino.search = "";
  destino.searchParams.set("volta", pedido.nextUrl.pathname + pedido.nextUrl.search);
  return NextResponse.redirect(destino);
}

export const config = { matcher: ["/painel/:path*"] };
