import type { Metadata } from "next";
import Link from "next/link";
import { AoRolar } from "@/components/site/ao-rolar";
import { Glossario } from "@/components/site/glossario";
import { PassosComScroll, type Passo } from "@/components/site/passos-com-scroll";
import { TituloDaPagina } from "@/components/site/titulo-da-pagina";

export const metadata: Metadata = {
  title: "Como funciona",
  description: "Da conversa com o vendedor à proposta no seu celular.",
};

const PASSOS: readonly Passo[] = [
  {
    etapa: "Seu veículo",
    titulo: "Conte sobre o veículo",
    texto: "Marca, modelo, ano e o estado onde ele circula. A placa pode ficar para depois.",
    detalhe: "Com esses dados já consultamos a tabela FIPE e conferimos na hora se o modelo tem cobertura.",
  },
  {
    etapa: "Planos e valores",
    titulo: "Compare os planos",
    texto: "O vendedor mostra o preço de cada um e o que muda entre eles.",
    detalhe: "Você enxerga mensalidade, adesão e participação lado a lado, sem surpresa no fechamento.",
  },
  {
    etapa: "Personalização",
    titulo: "Ajuste ao que você precisa",
    texto: "Dá para somar adicionais, como mais dias de carro reserva ou cobertura maior para terceiros.",
    detalhe: "Cada adicional mostra exatamente quanto acrescenta na mensalidade antes de você confirmar.",
  },
  {
    etapa: "Proposta no celular",
    titulo: "Receba a proposta no celular",
    texto: "Chega por um link, sem senha e sem instalar nada. Ela vale por 7 dias.",
    detalhe: "Se a tabela mudar depois do envio, o valor combinado na sua proposta continua garantido dentro do prazo.",
  },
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

      <div data-tutorial="passos"><PassosComScroll passos={PASSOS} /></div>

      <section className="bg-areia/50 border-y border-linha/50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <AoRolar as="h2" className="mb-10 text-4xl font-bold">O que você paga</AoRolar>
          <Glossario />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <AoRolar as="h2" className="text-4xl font-bold">Dúvidas comuns</AoRolar>
        <div className="mt-8 max-w-3xl divide-y divide-linha border-y border-linha">
          {DUVIDAS.map(({ pergunta, resposta }, i) => (
            <AoRolar as="details" key={pergunta} atraso={i * 70} className="py-5">
              <summary className="cursor-pointer text-lg font-semibold">{pergunta}</summary>
              <p className="mt-3 text-grafite">{resposta}</p>
            </AoRolar>
          ))}
        </div>
        <AoRolar atraso={120}>
          <Link href="/planos" className="mt-10 inline-block rounded-full bg-indigo-forte px-7 py-3.5 font-semibold text-white hover:bg-indigo-fundo">
            Conhecer os planos
          </Link>
        </AoRolar>
      </section>
    </>
  );
}
