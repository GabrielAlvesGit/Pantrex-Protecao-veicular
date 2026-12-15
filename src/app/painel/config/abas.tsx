"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const ABAS = [
  ["tabelas", "Tabelas de preços"],
  ["planos", "Planos"],
  ["adicionais", "Adicionais"],
  ["servicos", "Serviços"],
  ["regionais", "Regionais"],
  ["bases", "Bases de vendas"],
  ["usuarios", "Usuários"],
  ["conferencia", "Conferência"],
] as const;

export function Abas() {
  const atual = usePathname().split("/")[3];
  const lista = useRef<HTMLUListElement>(null);

  // No celular a faixa rola para o lado: a aba aberta precisa estar à vista
  useEffect(() => {
    const aba = lista.current?.querySelector<HTMLElement>("[aria-current]");
    if (aba && lista.current) lista.current.scrollLeft = aba.offsetLeft - 16;
  }, [atual]);

  return (
    <nav aria-label="Configuração" className="border-b border-linha">
      <ul ref={lista} className="relative mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 md:px-8">
        {ABAS.map(([id, nome]) => (
          <li key={id} className="shrink-0">
            <Link
              href={`/painel/config/${id}`}
              aria-current={id === atual ? "page" : undefined}
              className="flex min-h-13 items-center font-medium text-grafite hover:text-noite aria-[current=page]:text-noite aria-[current=page]:shadow-[inset_0_-3px_0_var(--color-sol)]"
            >
              {nome}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
