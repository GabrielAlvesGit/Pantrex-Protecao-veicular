"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AoRolar } from "./ao-rolar";

interface PlanoResumo {
  id: string;
  nome: string;
  descricao: string;
}

const FOTOS_DOS_PLANOS: Record<string, string> = {
  essencial: "/marca/plano-essencial.jpg",
  principal: "/marca/plano-principal.jpg",
  motocicleta: "/marca/plano-motocicleta.jpg",
};

/** Lista de planos da capa com miniatura fixa no primeiro plano que desliza para o item destacado. */
export function ListaDePlanos({ planos }: { planos: PlanoResumo[] }) {
  const [ativo, setAtivo] = useState<{ indice: number; topo: number; altura: number }>({
    indice: 0,
    topo: 0,
    altura: 0,
  });

  function destacar(indice: number, elemento: HTMLElement) {
    setAtivo({
      indice,
      topo: elemento.offsetTop,
      altura: elemento.offsetHeight,
    });
  }

  function voltarAoInicial() {
    setAtivo({ indice: 0, topo: 0, altura: 0 });
  }

  return (
    <div className="relative mt-10">
      <ul
        onMouseLeave={voltarAoInicial}
        className="divide-y divide-linha border-y border-linha"
      >
        {planos.map((plano, indice) => {
          const foto = FOTOS_DOS_PLANOS[plano.id];
          return (
            <AoRolar
              as="li"
              key={plano.id}
              atraso={indice * 80}
              onMouseEnter={(e) => destacar(indice, e.currentTarget)}
              onFocus={(e) => destacar(indice, e.currentTarget)}
              className="relative"
            >
              <Link
                href={`/planos#${plano.id}`}
                className="group grid gap-2 py-7 md:min-h-28 md:grid-cols-[1fr_1.6fr_11.5rem_auto] md:items-center md:gap-8"
              >
                <span className="font-titulo text-3xl font-bold group-hover:text-indigo-forte">{plano.nome}</span>
                <span className="text-lg text-grafite">{plano.descricao}</span>
                <span aria-hidden="true" className="hidden md:block" />
                <span className="font-semibold text-indigo-forte underline-offset-4 group-hover:underline">
                  Ver o que inclui
                </span>
                {foto && indice === 0 && (
                  <span
                    aria-hidden="true"
                    className="mt-2 w-40 overflow-hidden rounded-2xl border border-linha bg-papel shadow-sm md:hidden"
                  >
                    <Image src={foto} alt="" width={320} height={240} className="aspect-4/3 w-full object-cover" />
                  </span>
                )}
              </Link>
            </AoRolar>
          );
        })}
      </ul>

      {/* Miniatura flutuante no desktop: inicia no Essencial e desliza verticalmente ao passar o mouse */}
      <div
        aria-hidden="true"
        style={{
          transform: `translateY(${ativo.topo}px)`,
          height: ativo.altura ? `${ativo.altura}px` : undefined,
        }}
        className="pointer-events-none absolute top-0 right-42 hidden items-center transition-transform duration-300 ease-(--curva) md:flex md:h-28"
      >
        <div className="relative aspect-4/3 w-40 overflow-hidden rounded-2xl border-2 border-papel bg-papel shadow-lg">
          {planos.map((plano, indice) => {
            const foto = FOTOS_DOS_PLANOS[plano.id];
            if (!foto) return null;
            return (
              <Image
                key={plano.id}
                src={foto}
                alt=""
                width={320}
                height={240}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
                  ativo.indice === indice ? "opacity-100" : "opacity-0"
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
