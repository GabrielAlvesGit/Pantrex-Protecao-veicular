"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BotaoLink } from "@/components/ui/botao";

const ITENS = [
  { href: "/painel", nome: "Início" },
  { href: "/painel/funil", nome: "Funil" },
  { href: "/painel/cotacoes", nome: "Cotações" },
];
const DO_ADMINISTRADOR = { href: "/painel/config", nome: "Configuração" };

/** Fixo à esquerda no computador; no celular, uma barra com o menu que abre. */
export function Menu({ nome, admin, sair }: { nome: string; admin: boolean; sair: () => Promise<void> }) {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);
  const atual = (href: string) => (href === "/painel" ? caminho === href : caminho.startsWith(href));

  return (
    <header
      className="cabecalho sticky top-0 z-20 bg-noite text-white print:hidden lg:flex lg:h-dvh lg:flex-col"
      onKeyDown={(e) => e.key === "Escape" && fechar()}
    >
      <div className="flex h-16 items-center justify-between px-4 lg:h-auto lg:px-6 lg:pt-8 lg:pb-10">
        <Link href="/painel" aria-label="Pantrex, início do painel" onClick={fechar}>
          <Image src="/marca/logo-claro.svg" alt="" width={137} height={32} priority unoptimized />
        </Link>
        <button
          type="button"
          aria-expanded={aberto}
          aria-controls="menu-do-painel"
          onClick={() => setAberto(!aberto)}
          className="min-h-11 rounded-full border border-current px-5 font-semibold lg:hidden"
        >
          {aberto ? "Fechar" : "Menu"}
        </button>
      </div>

      <div
        id="menu-do-painel"
        data-aberto={aberto || undefined}
        className="hidden flex-1 flex-col gap-8 border-t border-white/15 px-4 pt-4 pb-6 data-aberto:flex lg:flex lg:border-0 lg:px-4 lg:pt-0"
      >
        <BotaoLink href="/painel/negociacoes/nova" onClick={fechar}>
          Nova negociação
        </BotaoLink>
        <nav aria-label="Principal">
          <ul className="space-y-1">
            {[...ITENS, ...(admin ? [DO_ADMINISTRADOR] : [])].map(({ href, nome: item }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={fechar}
                  aria-current={atual(href) ? "page" : undefined}
                  className="flex min-h-11 items-center rounded-campo px-4 font-medium text-ceu hover:bg-white/10 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-white aria-[current=page]:shadow-[inset_3px_0_0_var(--color-sol)]"
                >
                  {item}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <form action={sair} className="mt-auto flex items-center justify-between gap-3 border-t border-white/15 px-2 pt-5">
          <p className="min-w-0 truncate">
            {nome}
            <span className="block text-sm text-ceu">{admin ? "Administrador" : "Vendedor"}</span>
          </p>
          <button className="min-h-11 cursor-pointer rounded-full px-3 font-semibold text-ceu hover:text-white">Sair</button>
        </form>
      </div>
    </header>
  );
}
