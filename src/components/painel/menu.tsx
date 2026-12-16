"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BotaoLink } from "@/components/ui/botao";
import { Icone, type NomeDoIcone } from "@/components/ui/icone";

interface Item {
  href: string;
  nome: string;
  icone: NomeDoIcone;
}

const DO_DIA_A_DIA: Item[] = [
  { href: "/painel", nome: "Início", icone: "inicio" },
  { href: "/painel/funil", nome: "Funil", icone: "funil" },
  { href: "/painel/cotacoes", nome: "Cotações", icone: "cotacoes" },
];
const DA_CONFIGURACAO: Item[] = [
  { href: "/painel/config/tabelas", nome: "Tabelas de preços", icone: "tabelas" },
  { href: "/painel/config/planos", nome: "Planos", icone: "planos" },
  { href: "/painel/config/adicionais", nome: "Adicionais", icone: "adicionais" },
  { href: "/painel/config/servicos", nome: "Serviços", icone: "servicos" },
  { href: "/painel/config/regionais", nome: "Regionais", icone: "regionais" },
  { href: "/painel/config/bases", nome: "Bases de vendas", icone: "bases" },
  { href: "/painel/config/usuarios", nome: "Usuários", icone: "usuarios" },
  { href: "/painel/config/conferencia", nome: "Conferência", icone: "conferencia" },
];

/** Fixo à esquerda no computador; no celular, uma barra com o menu que abre. */
export function Menu({ nome, admin, sair }: { nome: string; admin: boolean; sair: () => Promise<void> }) {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  return (
    <header
      className="cabecalho sticky top-0 z-20 bg-linear-to-b from-indigo-forte to-indigo-fundo text-white print:hidden lg:flex lg:h-dvh lg:flex-col"
      onKeyDown={(e) => e.key === "Escape" && fechar()}
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-4 lg:h-auto lg:px-6 lg:py-7">
        <Link href="/painel" aria-label="Pantrex, início do painel" onClick={fechar}>
          <Image src="/marca/logo-claro.svg" alt="" width={137} height={32} priority unoptimized />
        </Link>
        <button
          type="button"
          aria-expanded={aberto}
          aria-controls="menu-do-painel"
          data-tutorial="nova" // No celular, a Nova negociação está dentro do menu
          onClick={() => setAberto(!aberto)}
          className="min-h-11 rounded-full border border-current px-5 font-semibold lg:hidden"
        >
          {aberto ? "Fechar" : "Menu"}
        </button>
      </div>

      <div
        id="menu-do-painel"
        data-aberto={aberto || undefined}
        className="hidden min-h-0 flex-1 flex-col border-t border-white/20 px-4 py-4 data-aberto:flex max-lg:max-h-[calc(100dvh-4rem)] lg:flex lg:border-0 lg:pt-0"
      >
        <BotaoLink data-tutorial="nova" estilo="destaque" href="/painel/negociacoes/nova" onClick={fechar} className="shrink-0">
          <Icone nome="mais" /> Nova negociação
        </BotaoLink>
        <nav aria-label="Principal" className="-mx-1 mt-5 min-h-0 flex-1 overflow-y-auto p-1 [scrollbar-color:rgb(255_255_255/0.35)_transparent] scrollbar-thin">
          <Itens itens={DO_DIA_A_DIA} aoClicar={fechar} />
          {admin && (
            <>
              <h2 id="menu-configuracao" className="mt-6 mb-1.5 px-3 font-texto text-sm font-semibold text-white/85">Configuração</h2>
              <Itens itens={DA_CONFIGURACAO} aoClicar={fechar} rotuladoPor="menu-configuracao" />
            </>
          )}
        </nav>
        <form action={sair} className="mt-3 flex shrink-0 items-center gap-3 border-t border-white/20 px-1 pt-4">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 font-titulo font-bold">{iniciais(nome)}</span>
          <p className="min-w-0 flex-1 truncate leading-tight">
            <strong className="font-semibold">{nome}</strong>
            <span className="block text-sm text-white/85">{admin ? "Administrador" : "Vendedor"}</span>
          </p>
          <button aria-label="Sair" title="Sair" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-white/15">
            <Icone nome="sair" />
          </button>
        </form>
      </div>
    </header>
  );
}

function Itens({ itens, aoClicar, rotuladoPor }: { itens: Item[]; aoClicar: () => void; rotuladoPor?: string }) {
  const caminho = usePathname();
  return (
    <ul aria-labelledby={rotuladoPor} className="space-y-0.5">
      {itens.map(({ href, nome, icone }) => (
        <li key={href}>
          <Link
            href={href}
            onClick={aoClicar}
            aria-current={(href === "/painel" ? caminho === href : caminho.startsWith(href)) ? "page" : undefined}
            className="flex min-h-11 items-center gap-3 rounded-campo px-3 font-medium hover:bg-white/12 aria-[current=page]:bg-papel aria-[current=page]:font-semibold aria-[current=page]:text-indigo-fundo"
          >
            <Icone nome={icone} />
            {nome}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/);
  return [partes[0], partes.length > 1 ? partes.at(-1) : ""].map((p) => p?.[0] ?? "").join("").toUpperCase();
}
