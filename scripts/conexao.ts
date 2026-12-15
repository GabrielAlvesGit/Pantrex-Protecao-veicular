import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { verificarConexao } from "../src/infrastructure/supabase/conexao.ts";

const arquivo = fileURLToPath(new URL("../.env.local", import.meta.url));
if (existsSync(arquivo)) process.loadEnvFile(arquivo);

const resultado = await verificarConexao(process.env);

if (resultado.situacao === "conectado") {
  console.log("Supabase conectado.");
} else if (resultado.situacao === "sem_configuracao") {
  console.error(`Faltam variáveis em .env.local: ${resultado.faltando.join(", ")}`);
  process.exitCode = 1;
} else {
  console.error(`Não conectou ao Supabase: ${resultado.motivo}`);
  process.exitCode = 1;
}
