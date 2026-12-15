import { AoRolar } from "./ao-rolar";

const TERMOS = [
  { nome: "Mensalidade", quando: "Todo mês", texto: "Muda com o plano, o valor FIPE do veículo e o estado onde ele circula." },
  { nome: "Adesão", quando: "Uma vez", texto: "Você paga na entrada, quando passa a fazer parte." },
  { nome: "Participação", quando: "Só se precisar", texto: "É a sua parte no custo se acontecer um evento, como batida ou roubo." },
];

export function Glossario() {
  return (
    <dl className="grid gap-px overflow-hidden rounded-cartao border border-linha bg-linha md:grid-cols-3">
      {TERMOS.map(({ nome, quando, texto }, i) => (
        <AoRolar key={nome} as="div" atraso={i * 90} className="bg-papel p-7">
          <dt>
            <span className="text-sm font-semibold text-indigo-forte">{quando}</span>
            <span className="mt-1 block font-titulo text-2xl font-bold">{nome}</span>
          </dt>
          <dd className="mt-3 text-grafite">{texto}</dd>
        </AoRolar>
      ))}
    </dl>
  );
}
