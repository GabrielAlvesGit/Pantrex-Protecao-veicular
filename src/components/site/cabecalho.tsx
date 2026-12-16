"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useAberturaFeita } from "./capa";
import { PAGINAS } from "./paginas";

function ouvirRolagem(avisar: () => void) {
  window.addEventListener("scroll", avisar, { passive: true });
  return () => window.removeEventListener("scroll", avisar);
}

/** O banner já saiu da tela: a segunda seção está no alto */
function passouDoBanner() {
  const banner = document.querySelector(".banner-inicio, .banner-topo");
  return banner !== null && banner.getBoundingClientRect().bottom <= 0;
}

/** Transparente no alto da página, branco ao rolar sobre o banner ou com o menu aberto, e vidro da segunda seção em diante. */
export function Cabecalho() {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const rolou = useSyncExternalStore(ouvirRolagem, () => window.scrollY > 8, () => false);
  const passou = useSyncExternalStore(ouvirRolagem, passouDoBanner, () => false);
  const solido = rolou || aberto;
  useAberturaFeita();

  return (
    <header
      data-solido={solido || undefined}
      data-vidro={(passou && !aberto) || undefined}
      className="cabecalho depois-da-abertura group/cabecalho fixed inset-x-0 top-0 z-20 border-b border-transparent text-white data-solido:border-linha data-solido:bg-papel data-solido:text-noite"
      onKeyDown={(e) => e.key === "Escape" && setAberto(false)}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-6">
        <Link href="/" aria-label="Pantrex, página inicial" onClick={() => setAberto(false)} className="relative">
          <Image src="/marca/logo.svg" alt="" width={154} height={36} unoptimized
            className="suave opacity-0 group-data-solido/cabecalho:opacity-100" />
          <Image src="/marca/logo-claro.svg" alt="" width={154} height={36} priority unoptimized
            className="suave absolute inset-0 group-data-solido/cabecalho:opacity-0" />
        </Link>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-9">
            {PAGINAS.map(({ href, nome }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={caminho === href ? "page" : undefined}
                  className="relative block py-2 font-medium after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:bg-sol after:transition-transform after:duration-(--duracao) after:ease-(--curva) hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 group-data-solido/cabecalho:aria-[current=page]:text-indigo-forte"
                >
                  {nome}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/painel"
                prefetch={false}
                className="flex min-h-11 items-center rounded-full border border-current px-6 font-semibold hover:bg-white hover:text-noite group-data-solido/cabecalho:hover:border-noite group-data-solido/cabecalho:hover:bg-noite group-data-solido/cabecalho:hover:text-white"
              >
                Entrar
              </Link>
            </li>
          </ul>
        </nav>

        <button
          type="button"
          aria-expanded={aberto}
          aria-controls="menu-celular"
          onClick={() => setAberto(!aberto)}
          className="min-h-11 rounded-full border border-current px-5 font-semibold md:hidden"
        >
          {aberto ? "Fechar" : "Menu"}
        </button>
      </div>

      <div
        id="menu-celular"
        inert={!aberto}
        className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-(--duracao) ease-(--curva) data-aberto:grid-rows-[1fr] md:hidden"
        data-aberto={aberto || undefined}
      >
        <nav aria-label="Principal" className="overflow-hidden">
          <ul className="border-t border-linha px-6 py-3">
            {PAGINAS.map(({ href, nome }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setAberto(false)}
                  aria-current={caminho === href ? "page" : undefined}
                  className="block py-3.5 text-lg font-medium aria-[current=page]:text-indigo-forte"
                >
                  {nome}
                </Link>
              </li>
            ))}
            <li className="border-t border-linha pt-4 pb-2">
              <Link href="/painel" prefetch={false} className="flex min-h-11 items-center justify-center rounded-full bg-noite font-semibold text-white">
                Entrar
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
