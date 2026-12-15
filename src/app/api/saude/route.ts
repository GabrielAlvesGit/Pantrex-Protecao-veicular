import { verificarConexao } from "@/infrastructure/supabase/conexao";

export const dynamic = "force-dynamic";

/** Mostra se o app publicado alcança o banco. Não revela motivo nem nome de variável. */
export async function GET() {
  const { situacao } = await verificarConexao(process.env);
  const bom = situacao === "conectado";
  // Meio minuto de cache: abrir em sequência não vira uma consulta ao banco por vez
  return Response.json(
    { app: "ok", banco: situacao },
    { status: bom ? 200 : 503, headers: { "Cache-Control": bom ? "public, s-maxage=30" : "no-store" } },
  );
}
