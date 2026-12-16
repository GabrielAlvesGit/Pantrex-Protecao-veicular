import { Icone } from "@/components/ui/icone";
import { dataBr } from "@/lib/formato";

/** Situação da cotação no dia de hoje: valendo, vencida ou fora da tabela. */
export function SeloDaCotacao({ status, validaAte, hoje }: { status: string; validaAte: string | null; hoje: string }) {
  const [classe, texto, icone] =
    status === "fora_da_tabela" || !validaAte
      ? ["bg-aurora", "Fora da tabela", "alerta"] as const
      : validaAte < hoje
        ? ["bg-perigo-claro text-perigo", `Venceu em ${dataBr(validaAte)}`, "calendario"] as const
        : validaAte === hoje
          ? ["bg-aurora", "Vence hoje", "relogio"] as const
          : ["bg-sucesso-claro text-sucesso", `Vale até ${dataBr(validaAte)}`, "visto"] as const;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap ${classe}`}>
      <Icone nome={icone} className="size-4" />
      {texto}
    </span>
  );
}
