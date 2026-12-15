import { lerCotacaoPeloToken, registrarVisualizacao } from "@/infrastructure/supabase/repositorios";
import { obterSessao } from "@/infrastructure/supabase/sessao";

/** O cliente abriu a proposta. O vendedor conferindo o próprio link não conta. */
export async function POST(_: Request, { params }: RouteContext<"/api/propostas/[token]/visto">) {
  if (!(await obterSessao())) {
    const cotacao = await lerCotacaoPeloToken((await params).token);
    if (cotacao) await registrarVisualizacao(cotacao);
  }
  return new Response(null, { status: 204 });
}
