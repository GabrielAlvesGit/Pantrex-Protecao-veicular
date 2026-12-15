"use client";

import { useEffect, useRef, useState } from "react";

export interface Passo {
  etapa: string;
  titulo: string;
  texto: string;
  detalhe: string;
}

/** Passos interativos com coluna lateral fixa (1, 2, 3, 4) que acompanha o scroll. */
export function PassosComScroll({ passos }: { passos: readonly Passo[] }) {
  const [ativo, setAtivo] = useState(0);
  const [visiveis, setVisiveis] = useState<Set<number>>(() => new Set([0]));
  const itensRef = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const elementos = itensRef.current.filter((el): el is HTMLLIElement => el !== null);
    if (elementos.length === 0) return;

    const observadorDeEntrada = new IntersectionObserver(
      (entradas) => {
        setVisiveis((anteriores) => {
          const proximo = new Set(anteriores);
          for (const entrada of entradas) {
            if (entrada.isIntersecting) {
              const indice = Number(entrada.target.getAttribute("data-indice"));
              if (!Number.isNaN(indice)) proximo.add(indice);
            }
          }
          return proximo;
        });
      },
      { threshold: 0.2 },
    );

    for (const el of elementos) {
      observadorDeEntrada.observe(el);
    }

    let frame = 0;
    function atualizarAtivoPeloScroll() {
      frame = 0;
      const alvoY = window.innerHeight * 0.42;
      let melhorIndice = 0;
      let menorDistancia = Infinity;

      for (let i = 0; i < elementos.length; i++) {
        const elemento = elementos[i];
        if (!elemento) continue;
        const ret = elemento.getBoundingClientRect();
        const centro = ret.top + ret.height / 2;
        const distancia = Math.abs(centro - alvoY);
        if (distancia < menorDistancia) {
          menorDistancia = distancia;
          melhorIndice = i;
        }
      }
      setAtivo(melhorIndice);
    }

    function aoRolar() {
      if (!frame) {
        frame = window.requestAnimationFrame(atualizarAtivoPeloScroll);
      }
    }

    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => {
      observadorDeEntrada.disconnect();
      window.removeEventListener("scroll", aoRolar);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [passos.length]);

  function irParaPasso(indice: number) {
    setAtivo(indice);
    itensRef.current[indice]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const progresso = passos.length > 1 ? (ativo / (passos.length - 1)) * 100 : 0;

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
      <div className="grid gap-12 md:grid-cols-[20rem_1fr] md:items-start md:gap-16 lg:grid-cols-[22rem_1fr] lg:gap-24">
        {/* Coluna lateral fixa no desktop com os números 1, 2, 3, 4 */}
        <aside className="hidden md:sticky md:top-28 md:block">
          <p className="text-sm font-semibold text-indigo-forte">
            Etapa {String(ativo + 1).padStart(2, "0")} de {String(passos.length).padStart(2, "0")}
          </p>

          <div className="mt-2 flex items-baseline gap-3">
            <span
              key={ativo}
              className="font-titulo text-7xl leading-none font-bold text-noite tabular-nums transition-all duration-300 ease-(--curva)"
            >
              {String(ativo + 1).padStart(2, "0")}
            </span>
            <span className="text-base font-medium text-grafite">{passos[ativo]?.etapa}</span>
          </div>

          <div className="relative mt-8">
            <span aria-hidden="true" className="absolute top-5 bottom-5 left-5 w-0.5 overflow-hidden bg-linha">
              <span
                style={{ height: `${progresso}%` }}
                className="block w-full bg-indigo-forte transition-[height] duration-500 ease-(--curva)"
              />
            </span>

            <ol className="relative space-y-5">
              {passos.map(({ titulo }, i) => {
                const selecionado = i === ativo;
                const passado = i < ativo;
                return (
                  <li key={titulo}>
                    <button
                      type="button"
                      onClick={() => irParaPasso(i)}
                      aria-current={selecionado ? "step" : undefined}
                      className="group flex w-full items-center gap-4 text-left"
                    >
                      <span
                        className={`grid size-10 shrink-0 place-items-center rounded-full font-titulo text-base font-bold transition-all duration-300 ease-(--curva) ${
                          selecionado
                            ? "scale-105 bg-indigo-forte text-white shadow-md"
                            : passado
                              ? "bg-ceu-claro text-indigo-forte"
                              : "bg-areia text-grafite group-hover:bg-ceu-claro/60 group-hover:text-noite"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span
                        className={`text-base transition-colors duration-300 ${
                          selecionado ? "font-bold text-noite" : "font-medium text-grafite group-hover:text-noite"
                        }`}
                      >
                        {titulo}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>

        {/* Lista de etapas que vai se revelando conforme o scroll */}
        <ol className="divide-y divide-linha">
          {passos.map(({ etapa, titulo, texto, detalhe }, i) => {
            const visivel = visiveis.has(i);
            const emFoco = i === ativo;
            return (
              <li
                key={titulo}
                ref={(el) => {
                  itensRef.current[i] = el;
                }}
                data-indice={i}
                className="py-12 first:pt-2 last:pb-6 md:min-h-[34vh] md:py-16"
              >
                <div
                  className={`transition-all duration-500 ease-(--curva) ${
                    !visivel
                      ? "translate-y-6 opacity-0"
                      : emFoco
                        ? "translate-y-0 opacity-100"
                        : "translate-y-0 opacity-55"
                  }`}
                >
                  <div className="flex items-center gap-3 md:hidden">
                    <span className="grid size-9 place-items-center rounded-full bg-indigo-forte font-titulo text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="text-sm font-semibold text-indigo-forte">{etapa}</span>
                  </div>

                  <p className="hidden text-sm font-semibold text-indigo-forte md:block">
                    {String(i + 1).padStart(2, "0")} · {etapa}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold text-balance md:text-4xl">{titulo}</h2>
                  <p className="mt-4 max-w-xl text-lg leading-relaxed text-grafite">{texto}</p>
                  <p className="mt-4 max-w-lg text-base text-noite/80">{detalhe}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
