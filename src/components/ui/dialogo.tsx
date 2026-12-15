"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Janela do próprio navegador: prende o foco, fecha com Esc e devolve o foco a quem abriu. */
export function Dialogo({ aberto, titulo, aoFechar, children }: { aberto: boolean; titulo: string; aoFechar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const janela = ref.current;
    if (aberto && !janela?.open) janela?.showModal();
    if (!aberto && janela?.open) janela.close();
  }, [aberto]);
  return (
    <dialog
      ref={ref}
      onClose={aoFechar}
      onClick={(e) => e.target === ref.current && aoFechar()}
      aria-label={titulo}
      className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-cartao bg-papel p-0 text-noite backdrop:bg-noite/55"
    >
      {aberto && (
        <div className="p-6">
          <h2 className="mb-4 text-2xl font-bold">{titulo}</h2>
          {children}
        </div>
      )}
    </dialog>
  );
}
