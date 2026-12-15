import type { PlanoCotado } from "@/domain/tipos";
import { reais } from "@/lib/formato";

/** A conta da mensalidade, linha a linha, para o cliente entender de onde sai o total. */
export function ContaDoPlano({ plano: p }: { plano: PlanoCotado }) {
  const marcados = p.adicionais.filter((a) => a.marcado);
  const cheio = p.mensalidade_original_centavos + p.adicionais_centavos;
  const desconto = cheio - p.mensalidade_final_centavos;

  return (
    <div className="rounded-cartao bg-ceu-claro p-5 [print-color-adjust:exact] print:break-inside-avoid">
      <p className="text-sm">Mensalidade</p>
      <p>
        <strong className="dinheiro text-4xl font-bold">{reais(p.mensalidade_final_centavos)}</strong> por mês
      </p>
      {(marcados.length > 0 || p.cupom_pct) && (
        <dl className="dinheiro mt-4 space-y-1.5 border-t border-ceu pt-4">
          <Linha nome={`Plano ${p.nome}`} valor={reais(p.mensalidade_original_centavos)} />
          {marcados.map((a) => (
            <Linha key={a.id} nome={a.nome} valor={a.preco_centavos ? `+ ${reais(a.preco_centavos)}` : "sem custo"} />
          ))}
          {p.cupom_pct && <Linha nome={`Cupom de ${p.cupom_pct}%`} valor={`− ${reais(desconto)}`} />}
        </dl>
      )}
    </div>
  );
}

const Linha = ({ nome, valor }: { nome: string; valor: string }) => (
  <div className="flex justify-between gap-4">
    <dt>{nome}</dt>
    <dd className="font-semibold whitespace-nowrap">{valor}</dd>
  </div>
);

export function Servicos({ itens, umaColuna }: { itens: string[]; umaColuna?: boolean }) {
  return (
    <ul className={`mt-4 gap-x-12 ${umaColuna ? "" : "md:columns-2 print:columns-2"}`}>
      {itens.map((s) => (
        <li key={s} className="flex break-inside-avoid gap-2.5 pb-2.5">
          <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-indigo">
            <path d="m2.5 8.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {s}
        </li>
      ))}
    </ul>
  );
}
