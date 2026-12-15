import type { Metadata } from "next";
import Image from "next/image";
import { TituloDaPagina } from "@/components/site/titulo-da-pagina";
import { listarRegionais } from "@/infrastructure/supabase/catalogo";

export const metadata: Metadata = {
  title: "Sobre nós",
  description: "O que a Pantrex acredita e onde ela atende.",
};

const COMPROMISSOS = [
  { titulo: "Preço que se explica", texto: "Toda proposta mostra o que você paga, quando paga e por quê." },
  { titulo: "Resposta inteira", texto: "Se o seu veículo não puder ser protegido, você sabe o motivo." },
  { titulo: "O combinado vale", texto: "A proposta enviada não muda, mesmo que a tabela de preços mude no dia seguinte." },
];

export default async function Sobre() {
  return (
    <>
      <TituloDaPagina titulo="Sobre nós">
        A Pantrex é uma associação de proteção veicular. A gente cuida do imprevisto para você cuidar do caminho.
      </TituloDaPagina>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[auto_1fr] md:items-center md:gap-20 md:py-24">
        <Image src="/marca/simbolo.svg" alt="" width={220} height={220} className="w-36 md:w-56" unoptimized />
        <div className="max-w-xl">
          <h2 className="revelar text-4xl font-bold">O sol dentro do anel</h2>
          <p className="mt-5 text-lg text-grafite">
            O nosso símbolo é um sol nascendo na estrada, com um anel em volta. O sol é a viagem que continua. O anel é a
            proteção que vai junto.
          </p>
        </div>
      </section>

      <section className="bg-noite text-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="revelar text-4xl font-bold">No que a gente não abre mão</h2>
          <ul className="mt-12 grid gap-10 md:grid-cols-3">
            {COMPROMISSOS.map(({ titulo, texto }) => (
              <li key={titulo} className="revelar">
                <h3 className="text-2xl font-bold">{titulo}</h3>
                <p className="mt-3 text-ceu">{texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="revelar text-4xl font-bold">Onde atendemos</h2>
        <dl className="mt-10 divide-y divide-linha border-y border-linha">
          {(await listarRegionais()).map(({ id, nome, ufs }) => (
            <div key={id} className="grid gap-1 py-5 sm:grid-cols-[14rem_1fr] sm:items-baseline">
              <dt className="font-titulo text-xl font-bold">{nome}</dt>
              <dd className="text-lg text-grafite">{ufs.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
