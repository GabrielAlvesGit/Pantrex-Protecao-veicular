"use client";

import { useEffect, useRef } from "react";
import { Botao } from "@/components/ui/botao";

/** Avisa o vendedor que a proposta foi aberta. No navegador, para não contar o robô que faz a prévia do link. */
export function MarcarVisualizacao({ token }: { token: string }) {
  const avisou = useRef(false);
  useEffect(() => {
    if (avisou.current) return;
    avisou.current = true;
    fetch(`/api/propostas/${token}/visto`, { method: "POST", keepalive: true }).catch(() => {});
  }, [token]);
  return null;
}

export function BotaoDeImprimir() {
  return (
    <Botao estilo="secundario" icone="imprimir" onClick={() => window.print()}>
      Salvar em PDF ou imprimir
    </Botao>
  );
}
