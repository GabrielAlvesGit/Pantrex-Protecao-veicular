import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AoRolar } from "@/components/site/ao-rolar";
import { FOTOS_DOS_PLANOS } from "@/components/site/fotos-dos-planos";
import { TituloDaPagina } from "@/components/site/titulo-da-pagina";
import { Icone } from "@/components/ui/icone";
import { listarPlanos } from "@/infrastructure/supabase/catalogo";

export const metadata: Metadata = {
  title: "Planos",
  description: "O que cada plano da Pantrex inclui, para carros e motos.",
};

type Plano = Awaited<ReturnType<typeof listarPlanos>>[number];

export default async function Planos() {
  const planos = await listarPlanos();
  // O que todos têm não ajuda a escolher: o cartão mostra só o que muda de um plano para o outro
  const emTodos = new Set(planos[0]?.servicos.map((s) => s.nome).filter((nome) => planos.every((p) => p.servicos.some((s) => s.nome === nome))));

  return (
    <>
      <TituloDaPagina titulo="Planos">
        O que cada um inclui. O preço sai na cotação, porque depende do valor FIPE e do estado onde o veículo circula.
      </TituloDaPagina>

      <section data-tutorial="comparar" aria-labelledby="titulo-comparar" className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <h2 id="titulo-comparar" className="text-4xl font-bold text-balance">O que muda de um para o outro</h2>
        <p className="mt-4 max-w-xl text-lg text-grafite">
          {emTodos.size} serviços são iguais em todos. Estes são os que fazem a diferença na hora de escolher.
        </p>
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {planos.map((plano, i) => (
            <AoRolar as="li" key={plano.id} atraso={i * 90} className="flex flex-col overflow-clip rounded-3xl border border-linha bg-white">
              <FotoDoPlano plano={plano} />
              <div className="flex flex-1 flex-col p-6 md:p-7">
                <p className="font-semibold text-indigo-forte">{plano.veiculo}</p>
                <h3 className="mt-1 text-3xl font-bold">{plano.nome}</h3>
                <p className="mt-1 text-grafite">{plano.descricao}</p>
                <div className="mt-6 flex-1 border-t border-linha pt-6">
                  <Servicos itens={plano.servicos.filter((s) => !emTodos.has(s.nome))} />
                </div>
                <a
                  href={`#${plano.id}`}
                  className="mt-7 flex min-h-12 items-center justify-center rounded-full border border-linha px-5 text-center font-semibold text-indigo-forte hover:border-indigo hover:bg-ceu-claro"
                >
                  Ver os {plano.servicos.length} serviços
                </a>
              </div>
            </AoRolar>
          ))}
        </ul>
      </section>

      <div className="bg-nevoa">
        <div className="mx-auto max-w-6xl space-y-6 px-6 py-16 md:py-24">
          <h2 className="text-4xl font-bold text-balance">A lista completa</h2>
          <p className="max-w-xl pb-4 text-lg text-grafite">
            Vale para todas as regiões. Em algumas, o plano inclui ainda mais, e a proposta mostra a lista exata do seu estado.
          </p>
          {planos.map((plano) => (
            <section
              key={plano.id}
              id={plano.id}
              aria-labelledby={`titulo-${plano.id}`}
              className="grid scroll-mt-24 items-start gap-8 rounded-3xl border border-linha bg-white p-6 md:p-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14"
            >
              <div className="lg:sticky lg:top-28">
                <p className="font-semibold text-indigo-forte">{plano.veiculo}</p>
                <h3 id={`titulo-${plano.id}`} className="mt-1 text-4xl font-bold">{plano.nome}</h3>
                <p className="mt-2 text-grafite">{plano.descricao}</p>
              </div>
              <div className="space-y-9">
                <Grupo titulo="Proteção e benefícios" itens={plano.servicos.filter((s) => s.tipo === "beneficio")} />
                <Grupo titulo="Assistência na estrada" itens={plano.servicos.filter((s) => s.tipo === "assistencia")} />
              </div>
            </section>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="amanhecer-faixa rounded-3xl px-6 py-12 text-white md:px-12 md:py-16">
          <h2 className="max-w-md text-4xl font-bold text-balance">Gostou de um deles?</h2>
          <p className="mt-4 max-w-xs text-lg sm:max-w-md">Com o modelo do veículo e o seu estado, o vendedor calcula o preço na hora.</p>
          <Link href="/como-funciona" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-sol px-7 font-semibold text-noite hover:bg-sol-claro">
            Ver como funciona
          </Link>
        </div>
      </section>
    </>
  );
}

function FotoDoPlano({ plano }: { plano: Plano }) {
  const foto = FOTOS_DOS_PLANOS[plano.id];
  // Plano criado pelo administrador ainda não tem foto: fica o amanhecer da marca
  if (!foto) return <div aria-hidden="true" className="amanhecer-faixa aspect-3/2" />;
  return <Image src={foto} alt="" width={640} height={427} sizes="(min-width: 64rem) 23rem, (min-width: 48rem) 50vw, 100vw" className="aspect-3/2 w-full object-cover" />;
}

function Grupo({ titulo, itens }: { titulo: string; itens: Plano["servicos"] }) {
  if (itens.length === 0) return null;
  return (
    <div>
      <h4 className="mb-4 text-xl font-bold">{titulo}</h4>
      <Servicos itens={itens} className="gap-x-10 sm:columns-2" />
    </div>
  );
}

function Servicos({ itens, className }: { itens: Plano["servicos"]; className?: string }) {
  return (
    <ul className={className}>
      {itens.map((s) => (
        <li key={s.id} className="mb-3 flex break-inside-avoid gap-3 leading-snug">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ceu-claro text-indigo-forte">
            <Icone nome="visto" className="size-4" />
          </span>
          {s.nome}
        </li>
      ))}
    </ul>
  );
}
