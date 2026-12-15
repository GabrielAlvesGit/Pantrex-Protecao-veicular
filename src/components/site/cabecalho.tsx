"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PAGINAS } from "./paginas";

export function Cabecalho() {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);

  const links = (classe: string) =>
    PAGINAS.map(({ href, nome }) => (
      <li key={href}>
        <Link
          href={href}
          onClick={() => setAberto(false)}
          aria-current={caminho === href ? "page" : undefined}
          className={`${classe} aria-[current=page]:text-indigo-forte`}
        >
          {nome}
        </Link>
      </li>
    ));

  return (
    <header
      className="sticky top-0 z-20 border-b border-linha bg-papel"
      onKeyDown={(e) => e.key === "Escape" && setAberto(false)}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-6">
        <Link href="/" aria-label="Pantrex, página inicial" onClick={() => setAberto(false)}>
          <Image src="/marca/logo.svg" alt="" width={154} height={36} priority unoptimized />
        </Link>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex gap-9">
            {links(
              "block border-b-3 border-transparent py-2 font-medium hover:text-indigo-forte aria-[current=page]:border-sol",
            )}
          </ul>
        </nav>

        <button
          type="button"
          aria-expanded={aberto}
          aria-controls="menu-celular"
          onClick={() => setAberto(!aberto)}
          className="min-h-11 rounded-full border border-linha px-5 font-semibold md:hidden"
        >
          {aberto ? "Fechar" : "Menu"}
        </button>
      </div>

      {aberto && (
        <nav id="menu-celular" aria-label="Principal" className="border-t border-linha md:hidden">
          <ul className="px-6 py-3">{links("block py-3.5 text-lg font-medium")}</ul>
        </nav>
      )}
    </header>
  );
}
