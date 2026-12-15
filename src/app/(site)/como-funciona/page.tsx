import type { Metadata } from "next";
import Link from "next/link";
import { Glossario } from "@/components/site/glossario";
import { TituloDaPagina } from "@/components/site/titulo-da-pagina";

export const metadata: Metadata = {
  title: "Como funciona",
  description: "Da conversa com o vendedor à proposta no seu celular.",
};

const PASSOS = [
  { titulo: "Conte sobre o veículo", texto: "Marca, modelo, ano e o estado onde ele circula. A placa pode ficar para depois." },
  { titulo: "Compare os planos", texto: "O vendedor mostra o preço de cada um e o que muda entre eles." },
  { titulo: "Ajuste ao que você precisa", texto: "Dá para somar adicionais, como mais dias de carro reserva ou cobertura maior para terceiros." },
  { titulo: "Receba a proposta no celular", texto: "Chega por um link, sem senha e sem instalar nada. Ela vale por 7 dias." },
];

const DUVIDAS = [
  { pergunta: "Todo veículo pode ser protegido?", resposta: "Não. Depende do modelo, do ano e do valor na tabela FIPE. Se o seu ficar de fora, o vendedor explica o motivo." },
  { pergunta: "O que é a tabela FIPE?", resposta: "É a referência de preço médio de veículos no Brasil. Usamos o valor dela para calcular a mensalidade." },
  { pergunta: "Meu preço muda se a tabela mudar?", resposta: "A proposta que você recebeu não muda enquanto estiver valendo. Depois de 7 dias, é preciso fazer outra." },
];

export default function ComoFunciona() {
  return (
    <>
      <TituloDaPagina titulo="Como funciona">Da primeira conversa à proposta no seu celular.</TituloDaPagina>

      <ol className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        {PASSOS.map(({ titulo, texto }, i) => (
          <li key={titulo} className="revelar relative grid grid-cols-[3.5rem_1fr] gap-5 pb-12 last:pb-0 md:gap-8">
            {i < PASSOS.length - 1 && <span aria-hidden="true" className="absolute top-14 bottom-0 left-7 border-l-2 border-ceu" />}
            <span className="grid size-14 place-items-center rounded-full border-4 border-indigo font-titulo text-xl font-bold">
              {i + 1}
            </span>
            <div className="pt-2">
              <h2 className="text-2xl font-bold">{titulo}</h2>
              <p className="mt-2 max-w-xl text-lg text-grafite">{texto}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="bg-areia">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="revelar mb-10 text-4xl font-bold">O que você paga</h2>
          <Glossario />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="revelar text-4xl font-bold">Dúvidas comuns</h2>
        <div className="mt-8 max-w-3xl divide-y divide-linha border-y border-linha">
          {DUVIDAS.map(({ pergunta, resposta }) => (
            <details key={pergunta} className="py-5">
              <summary className="cursor-pointer text-lg font-semibold">{pergunta}</summary>
              <p className="mt-3 text-grafite">{resposta}</p>
            </details>
          ))}
        </div>
        <Link href="/planos" className="mt-10 inline-block rounded-full bg-indigo-forte px-7 py-3.5 font-semibold text-white hover:bg-indigo-fundo">
          Conhecer os planos
        </Link>
      </section>
    </>
  );
}
