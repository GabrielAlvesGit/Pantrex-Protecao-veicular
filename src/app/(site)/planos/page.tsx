import type { Metadata } from "next";
import { AoRolar } from "@/components/site/ao-rolar";
import { TituloDaPagina } from "@/components/site/titulo-da-pagina";
import { SecaoAnimada } from "@/components/site/secao-animada";
import { listarPlanos } from "@/infrastructure/supabase/catalogo";

export const metadata: Metadata = {
  title: "Planos",
  description: "O que cada plano da Pantrex inclui, para carros e motos.",
};

export default async function Planos() {
  const planos = await listarPlanos();

  return (
    <>
      <TituloDaPagina titulo="Planos">
        O que cada um inclui. O preço sai na cotação, porque depende do valor FIPE e do estado onde o veículo circula.
      </TituloDaPagina>

      <div className="mx-auto max-w-6xl px-6">
        {planos.map((plano, i) => (
          <section
            key={plano.id}
            id={plano.id}
            className={`grid scroll-mt-18 gap-8 py-14 md:grid-cols-[1fr_2fr] md:py-20 ${i > 0 ? "border-t border-linha" : ""}`}
          >
            <AoRolar className="grid content-start gap-2" atraso={Math.min(i * 80, 240)}>
              <p className="font-semibold text-indigo-forte">{plano.veiculo}</p>
              <h2 className="text-4xl font-bold">{plano.nome}</h2>
              <p className="text-lg text-grafite">{plano.descricao}</p>
              <p className="text-grafite">{plano.servicos.length} serviços em todas as regiões</p>
            </AoRolar>
            <ul className="gap-x-10 sm:columns-2">
              {plano.servicos.map((servico, j) => (
                <AoRolar
                  as="li"
                  key={servico}
                  atraso={Math.min(j * 35, 280)}
                  className="relative mb-3.5 break-inside-avoid pl-6"
                >
                  <span aria-hidden="true" className="absolute top-2 left-0 size-2.5 rounded-full border-3 border-indigo" />
                  {servico}
                </AoRolar>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <SecaoAnimada tag="p" className="mx-auto max-w-6xl px-6 pb-20 text-grafite" atraso={planos.length * 100}>
        Em algumas regiões o plano inclui mais serviços. A proposta mostra a lista exata para o seu estado.
      </SecaoAnimada>
    </>
  );
}
