import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

/** Carrega os arquivos de ambiente locais, se existirem. O que já está no ambiente tem preferência. */
export function carregarAmbiente() {
  for (const arquivo of [".env.local", ".env.testes"]) if (existsSync(arquivo)) process.loadEnvFile(arquivo);
}

export function variavel(nome: string): string {
  const valor = process.env[nome];
  if (!valor) throw new Error(`Falta a variável ${nome}. Veja o .env.example.`);
  return valor;
}

const semSessao = { auth: { persistSession: false, autoRefreshToken: false } };

export const clienteDoServidor = () =>
  createClient(variavel("NEXT_PUBLIC_SUPABASE_URL"), variavel("SUPABASE_SECRET_KEY"), semSessao);

export const clientePublico = () =>
  createClient(variavel("NEXT_PUBLIC_SUPABASE_URL"), variavel("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), semSessao);
