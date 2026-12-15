import Image from "next/image";
import Link from "next/link";
import { PAGINAS } from "./paginas";

export function Rodape() {
  return (
    <footer className="bg-noite text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-14 md:flex-row md:justify-between">
        <div>
          <Image src="/marca/logo-claro.svg" alt="Pantrex" width={154} height={36} loading="eager" unoptimized />
          <p className="mt-4 text-ceu">Proteção pra seguir viagem.</p>
        </div>
        <nav aria-label="Rodapé">
          <ul className="flex flex-wrap gap-x-8 gap-y-1">
            {PAGINAS.map(({ href, nome }) => (
              <li key={href}>
                <Link href={href} className="block py-2.5 hover:text-ceu">
                  {nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mx-auto max-w-6xl px-6">
        <p className="border-t border-white/15 py-6 text-sm text-ceu">
          Pantrex é uma marca fictícia, criada para um teste técnico.
        </p>
      </div>
    </footer>
  );
}
