import type { ReactNode } from "react";
import { Icone, type NomeDoIcone } from "@/components/ui/icone";
import { BotaoDoTutorial } from "@/components/ui/tutorial";

/**
 * Cabeçalho e respiro iguais em todas as telas do painel.
 * `cheia`: no computador, ocupa a janela sem rolar a página; quem rola é o conteúdo.
 */
export function Pagina({ titulo, icone, descricao, acoes, cheia, children }: {
  titulo?: ReactNode;
  icone?: NomeDoIcone;
  descricao?: ReactNode;
  acoes?: ReactNode;
  cheia?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`px-4 py-8 md:px-8 ${cheia ? "lg:flex lg:h-dvh lg:flex-col lg:pb-5" : "mx-auto max-w-7xl md:py-10"}`}>
      {titulo && (
        <div className={`flex flex-wrap items-end justify-between gap-x-6 gap-y-4 ${cheia ? "mb-5" : "mb-8"}`}>
          <div className="flex min-w-0 items-start gap-4">
            {icone && (
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ceu-claro text-indigo-forte max-sm:hidden">
                <Icone nome={icone} className="size-6" />
              </span>
            )}
            <div className="min-w-0">
              <h1 className="text-3xl font-bold text-balance wrap-anywhere md:text-4xl">{titulo}</h1>
              {descricao && <div className="mt-2 max-w-2xl text-grafite">{descricao}</div>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <BotaoDoTutorial className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold text-indigo-forte hover:bg-ceu-claro print:hidden" />
            {acoes}
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
