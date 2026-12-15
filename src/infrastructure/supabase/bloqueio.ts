import "server-only";
import { clienteSecreto } from "./clientes";

/** Quantos pedidos cada IP pode fazer e por quanto tempo fica de fora quando passa disso. */
const LIMITES = {
  /** Folgado de propósito: uma equipe inteira de vendas costuma sair pelo mesmo IP */
  pedidos: { p_limite: 600, p_janela: "1 minute", p_bloqueio: "5 minutes" },
  /** A tentativa certa é devolvida: no fim, só senha errada conta */
  senhas: { p_limite: 9, p_janela: "15 minutes", p_bloqueio: "15 minutes" },
} as const;

/** Na Vercel, o x-real-ip é escrito por ela: quem acessa não consegue inventar outro. */
export const ipDe = (cabecalhos: Headers) => cabecalhos.get("x-real-ip") ?? cabecalhos.get("x-forwarded-for") ?? "local";

/**
 * Soma ao contador do IP e devolve quantos segundos faltam de bloqueio (0 = liberado).
 * O contador fica no banco porque cada pedido pode cair num servidor diferente.
 * Se ele não responder, o pedido passa: uma falha aqui não pode parar quem está vendendo.
 */
export async function contarAcesso(tipo: keyof typeof LIMITES, ip: string, soma = 1): Promise<number> {
  const { data, error } = await clienteSecreto().rpc("contar_acesso", { p_chave: `${tipo}:${ip}`, p_soma: soma, ...LIMITES[tipo] });
  if (error) console.error("Contador de acessos fora do ar:", error.message);
  return data ?? 0;
}
