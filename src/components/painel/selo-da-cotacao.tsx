import { dataBr } from "@/lib/formato";

/** Situação da cotação no dia de hoje: valendo, vencida ou fora da tabela. */
export function SeloDaCotacao({ status, validaAte, hoje }: { status: string; validaAte: string | null; hoje: string }) {
  const [classe, texto] =
    status === "fora_da_tabela" || !validaAte
      ? ["bg-aurora", "Fora da tabela"]
      : validaAte < hoje
        ? ["bg-perigo-claro text-perigo", `Venceu em ${dataBr(validaAte)}`]
        : validaAte === hoje
          ? ["bg-aurora", "Vence hoje"]
          : ["bg-sucesso-claro text-sucesso", `Vale até ${dataBr(validaAte)}`];
  return <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap ${classe}`}>{texto}</span>;
}
