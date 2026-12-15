import Link from "next/link";
import { Glossario } from "@/components/site/glossario";
import { Horizonte } from "@/components/site/horizonte";
import { listarPlanos } from "@/infrastructure/supabase/catalogo";

const COBERTURAS = [
  { titulo: "Roubo, furto e perda total", texto: "100% da tabela FIPE." },
  { titulo: "Colisão", texto: "E o prejuízo causado a terceiros, até o limite do plano." },
  { titulo: "Danos da natureza", texto: "Enchente, raios e queda de árvore." },
  { titulo: "Assistência 24h", texto: "Guincho, pane seca e pane elétrica." },
];

export default async function Inicio() {
  return (
    <>
      <section className="relative isolate bg-linear-to-tr from-indigo-forte via-indigo-forte to-indigo-fundo min-h-dvh">
        <Horizonte />
        <div className="relative mx-auto min-h-[712px] max-w-6xl px-6 pt-34 pb-72 md:min-h-[752px] md:pt-42">
          <h1 className="max-w-2xl text-5xl leading-[1.05] font-bold text-balance text-white md:text-7xl">
            Proteção pra seguir viagem.
          </h1>
          <p className="mt-6 max-w-md text-lg text-white">
            Carro ou moto protegidos, com preço claro desde a primeira conversa.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link href="/planos" className="rounded-full bg-sol px-7 py-3.5 font-semibold text-noite hover:bg-sol-claro">
              Conhecer os planos
            </Link>
            <Link href="/como-funciona" className="py-3 font-semibold text-white underline underline-offset-4">
              Como funciona
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <h2 className="revelar max-w-xl text-4xl font-bold text-balance">O que todo plano já inclui</h2>
        <ul className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2">
          {COBERTURAS.map(({ titulo, texto }) => (
            <li key={titulo} className="revelar border-t-3 border-indigo pt-5">
              <h3 className="text-2xl font-bold">{titulo}</h3>
              <p className="mt-2 text-grafite">{texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-areia">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <h2 className="revelar max-w-xl text-4xl font-bold text-balance">Três valores, sem letra miúda</h2>
          <p className="mt-4 mb-12 max-w-lg text-lg text-grafite">
            É tudo o que você precisa entender para comparar uma proposta.
          </p>
          <Glossario />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <h2 className="revelar text-4xl font-bold">Escolha pelo seu dia a dia</h2>
        <ul className="mt-10 divide-y divide-linha border-y border-linha">
          {(await listarPlanos()).map((plano) => (
            <li key={plano.id} className="revelar">
              <Link
                href={`/planos#${plano.id}`}
                className="group grid gap-1 py-7 md:grid-cols-[1fr_2fr_auto] md:items-baseline md:gap-8"
              >
                <span className="font-titulo text-3xl font-bold group-hover:text-indigo-forte">{plano.nome}</span>
                <span className="text-lg text-grafite">{plano.descricao}</span>
                <span className="font-semibold text-indigo-forte underline-offset-4 group-hover:underline">
                  Ver o que inclui
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
