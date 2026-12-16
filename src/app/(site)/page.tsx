import Link from "next/link";
import { CoberturasInclusas } from "@/components/site/coberturas-inclusas";
import { Glossario } from "@/components/site/glossario";
import { Horizonte } from "@/components/site/horizonte";
import { ListaDePlanos } from "@/components/site/lista-de-planos";
import { SecaoAnimada } from "@/components/site/secao-animada";
import { listarPlanos } from "@/infrastructure/supabase/catalogo";

export default async function Inicio() {
  const planos = await listarPlanos();

  return (
    <>
      <section className="banner-inicio relative isolate bg-linear-to-tr from-indigo from-35% to-indigo-fundo min-h-dvh">
        <Horizonte />
        <div className="relative mx-auto min-h-178 max-w-6xl px-6 pt-34 pb-72 md:min-h-188 md:pt-42">
          <div className="banner-texto">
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
        </div>
      </section>

      <CoberturasInclusas />

      <SecaoAnimada className="bg-areia/50 border-y border-linha/50">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <h2 className="max-w-xl text-4xl font-bold text-balance">Três valores, sem letra miúda</h2>
          <p className="mt-4 mb-12 max-w-lg text-lg text-grafite">
            É tudo o que você precisa entender para comparar uma proposta.
          </p>
          <div data-tutorial="valores"><Glossario /></div>
        </div>
      </SecaoAnimada>

      <SecaoAnimada className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <h2 className="text-4xl font-bold">Escolha pelo seu dia a dia</h2>
        <ListaDePlanos planos={planos.map(({ id, nome, descricao }) => ({ id, nome, descricao }))} />
      </SecaoAnimada>
    </>
  );
}
