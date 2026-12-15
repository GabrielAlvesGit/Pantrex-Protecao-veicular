"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { MotivoDaPerda, MoverEtapa, type AcaoDeMover } from "@/components/painel/mover-etapa";
import { Aviso } from "@/components/ui/aviso";
import { Entrada } from "@/components/ui/campo";
import { ETAPAS, ORDEM_DAS_ETAPAS, type Etapa } from "@/domain/negociacao";
import { normalizar } from "@/domain/motor/basico";
import { dataBr, reais } from "@/lib/formato";

export interface CartaoDoFunil {
  id: string;
  etapa: Etapa;
  cliente: string;
  placa: string;
  veiculo: string;
  vendedor: string | null;
  mensalidade: number | null;
  validaAte: string | null;
  vencida: boolean;
  foraDaTabela: boolean;
}

/** Arrastar no computador; no celular e no teclado, a lista de etapas de cada cartão faz o mesmo. */
export function Quadro({ cartoes, mover }: { cartoes: CartaoDoFunil[]; mover: AcaoDeMover }) {
  const [atuais, moverNaTela] = useOptimistic(cartoes, (lista, { id, para }: { id: string; para: Etapa }) =>
    lista.map((c) => (c.id === id ? { ...c, etapa: para } : c)),
  );
  const [, iniciar] = useTransition();
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [aberta, setAberta] = useState<Etapa>("novo_lead");
  const [arrastando, setArrastando] = useState<string | null>(null);
  const [sobre, setSobre] = useState<Etapa | null>(null);
  const [perdendo, setPerdendo] = useState<CartaoDoFunil | null>(null);

  const termo = normalizar(busca);
  const visiveis = termo ? atuais.filter((c) => normalizar(c.cliente).includes(termo) || c.placa.includes(termo)) : atuais;
  const daEtapa = (e: Etapa) => visiveis.filter((c) => c.etapa === e);

  const soltar = (para: Etapa) => {
    const cartao = atuais.find((c) => c.id === arrastando);
    setArrastando(null);
    setSobre(null);
    if (!cartao || cartao.etapa === para) return;
    if (para === "perdida") return setPerdendo(cartao);
    iniciar(async () => {
      moverNaTela({ id: cartao.id, para });
      setErro((await mover(cartao.id, para)).erro ?? "");
    });
  };

  return (
    <>
      <Entrada
        rotulo="Buscar por cliente ou placa"
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        className="mb-6 max-w-sm"
      />
      {erro && <Aviso tom="perigo" className="mb-6">{erro}</Aviso>}

      <div role="tablist" aria-label="Etapas" className="mb-5 flex flex-wrap gap-2 lg:hidden">
        {ORDEM_DAS_ETAPAS.map((e) => (
          <button
            key={e}
            type="button"
            role="tab"
            aria-selected={aberta === e}
            onClick={() => setAberta(e)}
            className="min-h-11 cursor-pointer rounded-full border border-linha px-4 font-medium aria-selected:border-noite aria-selected:bg-noite aria-selected:text-white"
          >
            {ETAPAS[e]} <span className="dinheiro opacity-75">{daEtapa(e).length}</span>
          </button>
        ))}
      </div>

      <div className="lg:grid lg:auto-cols-[minmax(12.5rem,1fr)] lg:grid-flow-col lg:gap-4 lg:overflow-x-auto lg:pb-4">
        {ORDEM_DAS_ETAPAS.map((etapa) => {
          const lista = daEtapa(etapa);
          const soma = lista.reduce((t, c) => t + (c.mensalidade ?? 0), 0);
          return (
            <section
              key={etapa}
              aria-label={ETAPAS[etapa]}
              onDragOver={(e) => {
                e.preventDefault();
                setSobre(etapa);
              }}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setSobre(null)}
              onDrop={(e) => {
                e.preventDefault();
                soltar(etapa);
              }}
              className={`suave rounded-cartao lg:min-h-[60vh] lg:bg-areia lg:p-3 ${aberta === etapa ? "" : "max-lg:hidden"} ${
                arrastando && sobre === etapa ? "lg:bg-ceu-claro lg:outline-2 lg:outline-indigo" : ""
              }`}
            >
              <h2 className="hidden items-baseline justify-between px-1 font-texto font-semibold lg:flex">
                {ETAPAS[etapa]} <span className="dinheiro text-grafite">{lista.length}</span>
              </h2>
              <p className="dinheiro mb-3 px-1 text-sm text-grafite empty:max-lg:hidden lg:min-h-5">{soma ? `${reais(soma)} por mês` : null}</p>
              <ul className="space-y-3">
                {lista.map((c) => (
                  <li
                    key={c.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", c.id);
                      setArrastando(c.id);
                    }}
                    onDragEnd={() => {
                      setArrastando(null);
                      setSobre(null);
                    }}
                    className={`suave rounded-cartao border border-linha bg-papel p-4 lg:cursor-grab ${arrastando === c.id ? "opacity-40" : ""}`}
                  >
                    <Link href={`/painel/negociacoes/${c.id}`} draggable={false} className="block text-noite hover:text-indigo-forte">
                      <strong className="block leading-snug break-words">{c.cliente}</strong>
                      <span className="mt-1 line-clamp-2 text-sm text-grafite">{c.veiculo}</span>
                    </Link>
                    <p className="mt-3 text-sm">
                      {c.foraDaTabela ? (
                        "Fora da tabela"
                      ) : c.validaAte === null ? (
                        <span className="text-grafite">Sem cotação</span>
                      ) : (
                        <>
                          {c.mensalidade !== null && <strong className="dinheiro block text-base">{reais(c.mensalidade)} por mês</strong>}
                          <span className={c.vencida && etapa !== "venda" && etapa !== "perdida" ? "font-medium text-perigo" : "text-grafite"}>
                            {c.vencida ? "Venceu em" : "Vale até"} {dataBr(c.validaAte)}
                          </span>
                        </>
                      )}
                      {c.vendedor && <span className="block text-grafite">{c.vendedor}</span>}
                    </p>
                    <div className="mt-3">
                      <MoverEtapa compacto negociacao={c.id} cliente={c.cliente} etapa={c.etapa} mover={mover} />
                    </div>
                  </li>
                ))}
              </ul>
              {lista.length === 0 && (
                <p className="rounded-cartao border border-dashed border-[#b9bac1] px-4 py-8 text-center text-sm text-grafite">
                  {termo ? "Ninguém com esse nome ou placa aqui." : "Nenhuma negociação nesta etapa."}
                </p>
              )}
            </section>
          );
        })}
      </div>

      <MotivoDaPerda
        cliente={perdendo?.cliente ?? ""}
        aberto={perdendo !== null}
        aoFechar={() => setPerdendo(null)}
        aoConfirmar={(motivo) => mover(perdendo?.id ?? "", "perdida", motivo)}
      />
    </>
  );
}
