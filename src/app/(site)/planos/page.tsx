import type { Metadata } from "next";
import { TituloDaPagina } from "@/components/site/titulo-da-pagina";
import { listarPlanos } from "@/infrastructure/dados/catalogo";

export const metadata: Metadata = {
  title: "Planos",
  description: "O que cada plano da Pantrex inclui, para carros e motos.",
};

export default function Planos() {
  return (
    <>
      <TituloDaPagina titulo="Planos">
        Dois para carro, um para moto. O preço sai na cotação, porque depende do valor FIPE e do estado onde o veículo
        circula.
      </TituloDaPagina>
      <div className="mx-auto max-w-6xl divide-y divide-linha px-6">
        {listarPlanos().map((plano) => (
          <section key={plano.id} id={plano.id} className="grid scroll-mt-18 gap-8 py-14 md:grid-cols-[1fr_2fr] md:py-20">
            <div>
              <p className="font-semibold text-indigo-forte">{plano.veiculo}</p>
              <h2 className="mt-1 text-4xl font-bold">{plano.nome}</h2>
              <p className="mt-3 text-lg text-grafite">{plano.descricao}</p>
              <p className="mt-6 text-grafite">{plano.servicos.length} serviços em todo o Brasil</p>
            </div>
            <ul className="gap-x-10 sm:columns-2">
              {plano.servicos.map((servico) => (
                <li key={servico} className="relative mb-3.5 break-inside-avoid pl-6">
                  <span aria-hidden="true" className="absolute top-2 left-0 size-2.5 rounded-full border-3 border-indigo" />
                  {servico}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mx-auto max-w-6xl px-6 pb-20 text-grafite">
        Em algumas regiões o Essencial inclui mais serviços. A proposta mostra a lista exata para o seu estado.
      </p>
    </>
  );
}
