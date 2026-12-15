import type { ReactNode } from "react";
import { AoRolar } from "./ao-rolar";

interface Cobertura {
  titulo: string;
  texto: string;
  icone: ReactNode;
}

const COBERTURAS: Cobertura[] = [
  {
    titulo: "Roubo, furto e perda total",
    texto: "Indenização integral de 100% da tabela FIPE para você não ficar no prejuízo.",
    icone: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 fill-none stroke-current stroke-[1.8]">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3 4.5 6.2v5.4c0 4.8 3.2 8.7 7.5 9.9 4.3-1.2 7.5-5.1 7.5-9.9V6.2L12 3Z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="m9 12.2 2 2 4-4.2" />
      </svg>
    ),
  },
  {
    titulo: "Colisão",
    texto: "Conserto do seu veículo e cobertura para prejuízos causados a terceiros, até o limite do plano.",
    icone: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 fill-none stroke-current stroke-[1.8]">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 15.5V12l2.1-4.5A2 2 0 0 1 7.9 6.3h8.2a2 2 0 0 1 1.8 1.2L20 12v3.5"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 15.5h18v2.2a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1v-.7H6.5v.7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2.2Z" />
        <circle cx="7" cy="13" r="1" fill="currentColor" stroke="none" />
        <circle cx="17" cy="13" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    titulo: "Danos da natureza",
    texto: "Proteção contra enchente, alagamento, queda de árvore, granizo e raios.",
    icone: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 fill-none stroke-current stroke-[1.8]">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6.5 16.5A4.2 4.2 0 0 1 6 8.2a5.5 5.5 0 0 1 10.6-1.2 4 4 0 0 1 1.4 7.8"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="m13 11.5-2.5 4.5h3L11.5 21" />
      </svg>
    ),
  },
  {
    titulo: "Assistência 24h",
    texto: "Guincho, pane seca, pane elétrica e socorro mecânico a qualquer hora.",
    icone: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 fill-none stroke-current stroke-[1.8]">
        <circle cx="12" cy="12" r="8.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5v4.8l3.2 2" />
      </svg>
    ),
  },
];

/** Seção editorial com as quatro coberturas presentes em todos os planos da Pantrex. */
export function CoberturasInclusas() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.45fr] lg:items-start lg:gap-20">
        <AoRolar>
          <h2 className="max-w-sm text-4xl leading-[1.08] font-bold text-balance md:text-5xl">
            O que todo plano já inclui
          </h2>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-grafite">
            Do carro do dia a dia à motocicleta, estas quatro proteções acompanham você desde o plano Essencial.
          </p>

          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-6">
            <div>
              <dt className="font-titulo text-4xl font-bold text-indigo-forte">100%</dt>
              <dd className="mt-1 text-sm text-grafite">da tabela FIPE</dd>
            </div>
            <div>
              <dt className="font-titulo text-4xl font-bold text-noite">24h</dt>
              <dd className="mt-1 text-sm text-grafite">de assistência no país</dd>
            </div>
          </dl>
        </AoRolar>

        <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
          {COBERTURAS.map(({ titulo, texto, icone }, i) => (
            <AoRolar as="li" key={titulo} atraso={i * 80}>
              <span className="inline-block text-indigo-forte">{icone}</span>
              <h3 className="mt-3 text-2xl font-bold">{titulo}</h3>
              <p className="mt-2 leading-relaxed text-grafite">{texto}</p>
            </AoRolar>
          ))}
        </ul>
      </div>
    </section>
  );
}
