import { verificarConexao } from "@/infrastructure/supabase/conexao";

export const dynamic = "force-dynamic";

/** Mostra se o app publicado alcança o banco. Não revela motivo nem nome de variável. */
export async function GET() {
  const { situacao } = await verificarConexao(process.env);
  return Response.json({ app: "ok", banco: situacao }, { status: situacao === "conectado" ? 200 : 503 });
}
