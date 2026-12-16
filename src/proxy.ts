import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { contarAcesso, ipDe } from "@/infrastructure/supabase/bloqueio";
import { cookieOptions } from "@/infrastructure/supabase/cookies";

/**
 * Barra quem faz pedidos demais e, no painel, renova a sessão e manda quem não entrou para o login.
 * É só a primeira porta: cada página e cada ação confere a sessão de novo, e o banco confere uma terceira vez.
 */
export async function proxy(pedido: NextRequest) {
  const noPainel = pedido.nextUrl.pathname.startsWith("/painel");
  const [bloqueio, resposta] = await Promise.all([
    contarAcesso("pedidos", ipDe(pedido.headers)),
    noPainel ? comSessao(pedido) : NextResponse.next(),
  ]);
  if (bloqueio === 0) return resposta;
  return new NextResponse(`Muitos acessos seguidos vindos da sua rede. Tente de novo em ${Math.ceil(bloqueio / 60)} min.`, {
    status: 429,
    headers: { "Retry-After": String(bloqueio), "Content-Type": "text/plain; charset=utf-8" },
  });
}

async function comSessao(pedido: NextRequest) {
  const tinhaSessao = pedido.cookies.getAll().some((c) => c.name.startsWith("sb-"));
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
  // Numa Server Action, quem redireciona é o exigirSessao: redirecionar aqui repetiria o envio na tela de login
  if (data.user || pedido.method === "POST") return resposta;

  const destino = pedido.nextUrl.clone();
  destino.pathname = "/entrar";
  destino.search = "";
  destino.searchParams.set("volta", pedido.nextUrl.pathname + pedido.nextUrl.search);
  // O cookie vencido fica até o próximo login: se uma busca em segundo plano o apagasse, o motivo se perderia
  if (tinhaSessao) destino.searchParams.set("motivo", "sessao");
  return NextResponse.redirect(destino);
}

export const config = { matcher: ["/painel/:path*", "/entrar", "/p/:path*", "/api/:path*"] };
