"use client";

import { useState } from "react";
import { CampoDinheiro } from "@/components/ui/campo";
import type { PlanoCotado } from "@/domain/tipos";
import { reais } from "@/lib/formato";

/** Um plano da comparação, com o que o vendedor pode ajustar nele. */
export function CartaoDoPlano({
  plano: p, escolhido, marcados, atualizando, destaques, conflitos, aoEscolher, aoMarcar, aoCombinarAdesao, adesaoCombinada,
}: {
  /** Os valores, calculados no servidor */
  plano: PlanoCotado;
  /** As escolhas aparecem na hora; o preço chega logo depois */
  escolhido: boolean;
  marcados: string[];
  atualizando: boolean;
  /** Serviços que nem todos os planos têm */
  destaques: Set<string>;
  conflitos: Record<string, string[]>;
  aoEscolher: () => void;
  aoMarcar: (adicional: string, marcado: boolean) => void;
  aoCombinarAdesao: (centavos: number | null, texto: string) => void;
  adesaoCombinada: number | null;
}) {
  const [todos, setTodos] = useState(false);
  const cheio = p.mensalidade_original_centavos + p.adicionais_centavos;
  const servicos = [...p.servicos].sort((a, b) => Number(destaques.has(b)) - Number(destaques.has(a)));
  const comuns = servicos.filter((s) => !destaques.has(s)).length;

  return (
    <article
      data-escolhido={escolhido || undefined}
      className="suave relative flex flex-col overflow-clip rounded-cartao border-2 border-linha bg-papel data-escolhido:border-indigo-forte"
    >
      <label className="group/escolha relative block cursor-pointer p-6 has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-sol">
        {/* O anel do sol marca o plano escolhido */}
        <span aria-hidden="true" className={`suave absolute -top-14 -right-14 size-32 rounded-full border-[7px] ${escolhido ? "border-sol" : "border-ceu-claro"}`} />
        <input type="radio" name="plano" checked={escolhido} onChange={aoEscolher} className="sr-only" />
        <span className="block pr-16 font-titulo text-2xl font-bold">{p.nome}</span>
        <span className="mt-1 block pr-16 text-grafite">{p.descricao}</span>
        <span className={`suave mt-5 block ${atualizando ? "opacity-40" : ""}`}>
          {p.cupom_pct && <s className="dinheiro block text-grafite"><span className="sr-only">Sem o cupom: </span>{reais(cheio)}</s>}
          <strong className="dinheiro text-4xl font-bold">{reais(p.mensalidade_final_centavos)}</strong>
          <span className="text-grafite"> por mês</span>
        </span>
        <span
          className={`suave mt-5 flex min-h-11 items-center justify-center rounded-full font-semibold ${
            escolhido ? "bg-ceu-claro text-indigo-fundo" : "bg-indigo-forte text-white group-hover/escolha:bg-indigo-fundo"
          }`}
        >
          {escolhido ? "Plano escolhido" : "Escolher este plano"}
        </span>
      </label>

      {p.adicionais.length > 0 && (
        <fieldset className="border-t border-linha px-6 py-5">
          <legend className="float-left mb-2 w-full font-semibold">Adicionais</legend>
          <ul className="clear-both -mx-2">
            {p.adicionais.map((a) => {
              const rivais = p.adicionais.filter((x) => conflitos[a.id]?.includes(x.id)).map((x) => x.nome);
              return (
                <li key={a.id}>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-campo px-2 py-2 hover:bg-nevoa">
                    <input type="checkbox" checked={marcados.includes(a.id)} onChange={(e) => aoMarcar(a.id, e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-indigo-forte" />
                    <span className="flex-1">
                      {a.nome}
                      {rivais.length > 0 && <span className="block text-sm text-grafite">No lugar de {rivais.join(" ou ")}</span>}
                    </span>
                    <span className="dinheiro whitespace-nowrap text-grafite">{a.preco_centavos ? `+ ${reais(a.preco_centavos)}` : "sem custo"}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}

      <div className="border-t border-linha px-6 py-5">
        <CampoDinheiro
          rotulo="Adesão, paga uma vez"
          centavos={adesaoCombinada}
          aoMudar={aoCombinarAdesao}
          placeholder={reais(p.adesao_original_centavos).replace(/^R\$\s*/, "")}
          ajuda={
            p.adesao_final_centavos === p.adesao_original_centavos
              ? "Valor da tabela. Digite outro se vocês combinarem."
              : `Na tabela: ${reais(p.adesao_original_centavos)}. Apague para voltar.`
          }
        />
      </div>

      <div className="flex-1 border-t border-linha px-6 py-5">
        <h3 className="font-texto font-semibold">O que está incluído</h3>
        <ul className="mt-3 space-y-2">
          {servicos.map((s) => (
            <li key={s} className={`flex gap-2.5 ${destaques.has(s) ? "font-semibold" : `text-grafite ${todos || destaques.size === 0 ? "" : "max-md:hidden"}`}`}>
              <svg aria-hidden="true" viewBox="0 0 16 16" className={`mt-1 size-4 shrink-0 ${destaques.has(s) ? "text-sol" : "text-indigo"}`}>
                <path d="m2.5 8.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {s}
            </li>
          ))}
        </ul>
        {destaques.size > 0 && comuns > 0 && !todos && (
          <button type="button" onClick={() => setTodos(true)} className="mt-2 min-h-11 cursor-pointer font-semibold text-indigo-forte md:hidden">
            Ver os outros {comuns}, iguais em todos
          </button>
        )}
      </div>
    </article>
  );
}
