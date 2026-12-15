import { ETAPAS, type Etapa } from "@/domain/negociacao";

const CORES: Record<Etapa, string> = {
  novo_lead: "bg-ceu-claro text-indigo-fundo",
  cotacao: "bg-ceu text-noite",
  em_negociacao: "bg-aurora text-noite",
  venda: "bg-sucesso-claro text-sucesso",
  perdida: "bg-perigo-claro text-perigo",
};

export function EtiquetaDaEtapa({ etapa }: { etapa: Etapa }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap ${CORES[etapa]}`}>{ETAPAS[etapa]}</span>;
}
