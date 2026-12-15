import type { Metadata } from "next";
import Image from "next/image";
import { AoRolar } from "@/components/site/ao-rolar";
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
  const regionais = await listarRegionais();

  return (
    <>
      <TituloDaPagina titulo="Sobre nós">
        A Pantrex é uma associação de proteção veicular. A gente cuida do imprevisto para você cuidar do caminho.
      </TituloDaPagina>

      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="grid gap-8 rounded-3xl border border-linha bg-areia/50 p-6 md:grid-cols-[1.05fr_1fr] md:items-center md:gap-12 md:p-10">
          <AoRolar className="overflow-hidden rounded-2xl shadow-sm">
            <Image
              src="/marca/sobre-estrada.jpg"
              alt="Veículo percorrendo estrada ao amanhecer"
              width={1200}
              height={900}
              className="aspect-4/3 w-full object-cover"
            />
          </AoRolar>
          <AoRolar className="max-w-xl" atraso={120}>
            <Image src="/marca/simbolo.svg" alt="" width={48} height={48} className="size-11" unoptimized />
            <h2 className="mt-4 text-4xl font-bold">O sol dentro do anel</h2>
            <p className="mt-4 text-lg leading-relaxed text-grafite">
              O nosso símbolo é um sol nascendo na estrada, com um anel em volta. O sol é a viagem que continua. O anel
              é a proteção que vai junto.
            </p>
          </AoRolar>
        </div>
      </section>

      <section className="bg-noite text-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <AoRolar as="h2" className="text-4xl font-bold">No que a gente não abre mão</AoRolar>
          <ul className="mt-12 grid gap-10 md:grid-cols-3">
            {COMPROMISSOS.map(({ titulo, texto }, i) => (
              <AoRolar as="li" key={titulo} atraso={i * 90}>
                <h3 className="text-2xl font-bold">{titulo}</h3>
                <p className="mt-3 text-ceu">{texto}</p>
              </AoRolar>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <AoRolar as="h2" className="text-4xl font-bold">Onde atendemos</AoRolar>
        <dl className="mt-10 divide-y divide-linha border-y border-linha">
          {regionais.map(({ id, nome, ufs }, i) => (
            <AoRolar
              key={id}
              as="div"
              atraso={Math.min(i * 50, 250)}
              className="grid gap-1 py-5 sm:grid-cols-[14rem_1fr] sm:items-baseline"
            >
              <dt className="font-titulo text-xl font-bold">{nome}</dt>
              <dd className="text-lg text-grafite">{ufs.join(", ")}</dd>
            </AoRolar>
          ))}
        </dl>
      </section>
    </>
  );
}
