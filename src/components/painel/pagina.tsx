import type { ReactNode } from "react";

/** Cabeçalho e respiro iguais em todas as telas do painel. */
export function Pagina({ titulo, descricao, acoes, children }: { titulo: ReactNode; descricao?: ReactNode; acoes?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold text-balance wrap-anywhere md:text-4xl">{titulo}</h1>
          {descricao && <div className="mt-2 max-w-2xl text-grafite">{descricao}</div>}
        </div>
        {acoes && <div className="flex flex-wrap items-center gap-3">{acoes}</div>}
      </div>
      {children}
    </div>
  );
}
