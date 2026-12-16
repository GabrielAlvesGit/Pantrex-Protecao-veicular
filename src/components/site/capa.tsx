"use client";

import { useEffect, useState, type ReactNode } from "react";

// Vale até a página ser recarregada: quem volta para o início navegando não vê a abertura de novo
let jaAbriu = false;

/** Chamado pelo cabeçalho, que está em todas as páginas do site: a abertura é só de quem chega pelo início. */
export function useAberturaFeita() {
  useEffect(() => {
    jaAbriu = true;
  }, []);
}

/**
 * A capa do início. Na chegada, abre como uma tela de carregamento: só o céu com o sol, na tela toda.
 * Depois a cena recua até encaixar, o resto aparece e o carro chega. O movimento está no globals.css.
 */
export function Capa({ children }: { children: ReactNode }) {
  const [abrir] = useState(() => !jaAbriu);

  return (
    <section data-abrir={abrir || undefined} className="banner-inicio relative isolate min-h-dvh overflow-hidden">
      {children}
    </section>
  );
}
