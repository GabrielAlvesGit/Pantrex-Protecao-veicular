import { caminhoFipeValido, consultarFipe } from "@/infrastructure/fipe";
import { obterSessao } from "@/infrastructure/supabase/sessao";

/** Só para quem entrou: a API da FIPE tem limite de uso. */
export async function GET(_: Request, { params }: RouteContext<"/api/fipe/[...caminho]">) {
  if (!(await obterSessao())) return Response.json({ erro: "Entre de novo para continuar." }, { status: 401 });
  const caminho = (await params).caminho.join("/");
  if (!caminhoFipeValido(caminho)) return Response.json({ erro: "Consulta inválida." }, { status: 400 });
  const resposta = await consultarFipe(caminho);
  return resposta
    ? Response.json(resposta)
    : Response.json({ erro: "A tabela FIPE não respondeu. Digite os dados à mão." }, { status: 502 });
}
