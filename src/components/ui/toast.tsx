"use client";

import { unstable_rethrow } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Retorno } from "@/lib/formulario";
import { Icone } from "./icone";

type Tom = "perigo" | "sucesso";

interface Toast {
  id: number;
  tom: Tom;
  texto: string;
}

const DURACAO: Record<Tom, number> = { perigo: 12_000, sucesso: 5_000 };
const NENHUM: Toast[] = [];

let toasts = NENHUM;
let proximo = 1;
const ouvintes = new Set<() => void>();

const trocar = (novos: Toast[]) => {
  toasts = novos;
  for (const avisarOuvinte of ouvintes) avisarOuvinte();
};
const ouvir = (ouvinte: () => void) => {
  ouvintes.add(ouvinte);
  return () => void ouvintes.delete(ouvinte);
};

/** Mostra um aviso no canto da tela. Um erro novo toma o lugar do anterior: vale o da última tentativa. */
export function avisar(texto: string, tom: Tom = "perigo") {
  trocar([...toasts.filter((t) => t.tom !== tom), { id: proximo++, tom, texto }]);
}

export const fecharErros = () => trocar(toasts.filter((t) => t.tom !== "perigo"));

/** Chama o servidor sem derrubar a tela se a internet cair: a falha vira um erro como os outros. */
export async function tentar<T extends object>(acao: () => Promise<T>): Promise<T | Retorno> {
  try {
    return await acao();
  } catch (e) {
    unstable_rethrow(e); // Trocar de página também chega aqui, e não é falha
    return { erro: "Não deu para falar com o servidor. Confira a internet e tente de novo." };
  }
}

/** Faz a ação e conta o resultado num aviso. Devolve se deu certo. */
export async function fazer(acao: () => Promise<Retorno>, sucesso?: string): Promise<boolean> {
  fecharErros();
  const { erro } = await tentar(acao);
  if (erro) avisar(erro);
  else if (sucesso) avisar(sucesso, "sucesso");
  return !erro;
}

export function Toasts() {
  const visiveis = useSyncExternalStore(ouvir, () => toasts, () => NENHUM);
  return (
    <div className="pointer-events-none fixed inset-x-4 top-20 z-50 flex flex-col items-end gap-3 sm:left-auto sm:w-96 lg:top-5 lg:right-5 print:hidden">
      {visiveis.map((t) => <Cartao key={t.id} toast={t} />)}
    </div>
  );
}

function Cartao({ toast: { id, tom, texto } }: { toast: Toast }) {
  const [parado, setParado] = useState(false);
  const fechar = () => trocar(toasts.filter((t) => t.id !== id));

  // Com o mouse em cima, a pessoa está lendo: o tempo para
  useEffect(() => {
    if (parado) return;
    const tempo = setTimeout(() => trocar(toasts.filter((t) => t.id !== id)), DURACAO[tom]);
    return () => clearTimeout(tempo);
  }, [id, tom, parado]);

  return (
    <div
      role={tom === "perigo" ? "alert" : "status"}
      onMouseEnter={() => setParado(true)}
      onMouseLeave={() => setParado(false)}
      className={`toast pointer-events-auto flex w-full items-start gap-3 rounded-cartao border bg-papel p-4 shadow-[0_16px_40px_rgb(22_25_41/0.18)] ${tom === "perigo" ? "border-perigo/40" : "border-sucesso/40"}`}
    >
      <span className={`grid size-9 shrink-0 place-items-center rounded-full ${tom === "perigo" ? "bg-perigo-claro text-perigo" : "bg-sucesso-claro text-sucesso"}`}>
        <Icone nome={tom === "perigo" ? "alerta" : "visto"} />
      </span>
      <p className="min-w-0 flex-1 self-center wrap-anywhere">{texto}</p>
      <button type="button" aria-label="Fechar aviso" onClick={fechar} className="-mt-1 -mr-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-grafite hover:bg-nevoa hover:text-noite">
        <Icone nome="fechar" className="size-4" />
      </button>
    </div>
  );
}
