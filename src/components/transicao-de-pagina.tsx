import { ViewTransition } from "react";

/**
 * Troca suave entre páginas. Use no template.tsx de cada área do sistema.
 * O movimento é definido em src/app/transicoes.css.
 */
export function TransicaoDePagina({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="pagina-entra" exit="pagina-sai" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
