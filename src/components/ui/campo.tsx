"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { lerReais, valorParaCampo } from "@/lib/formato";
import { ComIcone, Icone, type NomeDoIcone } from "./icone";

interface Moldura {
  rotulo: string;
  erro?: string;
  ajuda?: ReactNode;
  opcional?: boolean;
  icone?: NomeDoIcone;
  /** Esconde o rótulo de quem vê, não de quem ouve: só para tabelas */
  rotuloOculto?: boolean;
}

const CAIXA =
  "w-full min-h-11 rounded-campo border border-[#8f919b] bg-papel px-3 text-noite placeholder:text-grafite hover:border-indigo aria-invalid:border-perigo disabled:bg-nevoa disabled:text-grafite";

function useMoldura({ erro, ajuda }: Moldura, id?: string) {
  const gerado = useId();
  const meu = id ?? gerado;
  return {
    id: meu,
    "aria-invalid": erro ? (true as const) : undefined,
    "aria-describedby": erro || ajuda ? `${meu}-nota` : undefined,
  };
}

function ComMoldura({ id, rotulo, erro, ajuda, opcional, icone, rotuloOculto, className, children }: Moldura & { id: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className={rotuloOculto ? "sr-only" : "mb-1.5 flex items-center gap-1.5 font-medium"}>
        {icone && <Icone nome={icone} className="size-4 text-indigo" />}
        <span>
          {rotulo}
          {opcional && <span className="font-normal text-grafite"> (opcional)</span>}
        </span>
      </label>
      {children}
      {(erro || ajuda) && (
        <p id={`${id}-nota`} className={`mt-1.5 text-sm ${erro ? "font-medium text-perigo" : "text-grafite"}`}>
          {erro ?? ajuda}
        </p>
      )}
    </div>
  );
}

export function Entrada({ rotulo, erro, ajuda, opcional, icone, rotuloOculto, className, ...input }: Moldura & ComponentProps<"input">) {
  const ligacao = useMoldura({ rotulo, erro, ajuda }, input.id);
  return (
    <ComMoldura {...{ rotulo, erro, ajuda, opcional, icone, rotuloOculto, className }} id={ligacao.id}>
      <input {...input} {...ligacao} className={CAIXA} />
    </ComMoldura>
  );
}

/** Busca com a lupa dentro do campo. O rótulo aparece como dica e continua lido em voz alta. */
export function CampoDeBusca({ rotulo, className = "", ...input }: { rotulo: string } & ComponentProps<"input">) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{rotulo}</span>
      <Icone nome="busca" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-indigo-forte" />
      <input type="search" placeholder={rotulo} {...input} className="min-h-11 w-full rounded-full border border-[#8f919b] bg-papel pr-4 pl-11 placeholder:text-grafite hover:border-indigo" />
    </label>
  );
}

export function Selecao({ rotulo, erro, ajuda, opcional, icone, rotuloOculto, className, children, ...select }: Moldura & ComponentProps<"select">) {
  const ligacao = useMoldura({ rotulo, erro, ajuda }, select.id);
  return (
    <ComMoldura {...{ rotulo, erro, ajuda, opcional, icone, rotuloOculto, className }} id={ligacao.id}>
      <select {...select} {...ligacao} className={CAIXA}>
        {children}
      </select>
    </ComMoldura>
  );
}

export function AreaDeTexto({ rotulo, erro, ajuda, opcional, icone, rotuloOculto, className, ...area }: Moldura & ComponentProps<"textarea">) {
  const ligacao = useMoldura({ rotulo, erro, ajuda }, area.id);
  return (
    <ComMoldura {...{ rotulo, erro, ajuda, opcional, icone, rotuloOculto, className }} id={ligacao.id}>
      <textarea rows={3} {...area} {...ligacao} className={`${CAIXA} py-2.5`} />
    </ComMoldura>
  );
}

/**
 * Valor em reais. Aceita "1500", "1.500,00" ou "R$ 1.500" e arruma ao sair do campo.
 * Entrega centavos em aoMudar e, no formulário, o texto digitado em `name`.
 */
export function CampoDinheiro({
  rotulo, erro, ajuda, opcional, icone, rotuloOculto, className, centavos, aoMudar, ...input
}: Moldura & Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange"> & {
  centavos?: number | null;
  aoMudar?: (centavos: number | null, texto: string) => void;
}) {
  const escrito = centavos == null ? "" : valorParaCampo(centavos);
  const [texto, setTexto] = useState(escrito);
  const [origem, setOrigem] = useState(centavos);
  // O valor mudou por fora (busca da FIPE, por exemplo): o campo acompanha
  if (centavos !== origem) {
    setOrigem(centavos);
    if (centavos !== lerReais(texto)) setTexto(escrito);
  }
  const invalido = texto.trim() !== "" && lerReais(texto) === null;
  const problema = erro ?? (invalido ? "Digite um valor em reais, como 1.500,00." : undefined);
  const ligacao = useMoldura({ rotulo, erro: problema, ajuda }, input.id);
  return (
    <ComMoldura {...{ rotulo, ajuda, opcional, icone, rotuloOculto, className }} erro={problema} id={ligacao.id}>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-grafite">R$</span>
        <input
          {...input}
          {...ligacao}
          inputMode="decimal"
          autoComplete="off"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            const lido = e.target.value.trim() ? lerReais(e.target.value) : null;
            setOrigem(lido);
            aoMudar?.(lido, e.target.value);
          }}
          onBlur={(e) => {
            const lido = lerReais(texto);
            if (lido !== null) setTexto(valorParaCampo(lido));
            input.onBlur?.(e);
          }}
          className={`${CAIXA} dinheiro pl-10`}
        />
      </div>
    </ComMoldura>
  );
}

/** Escolha entre poucas opções, todas à vista. */
export function Opcoes<T extends string>({
  rotulo, icone, nome, valor, opcoes, aoMudar, className,
}: {
  rotulo: string;
  icone?: NomeDoIcone;
  nome: string;
  valor: T;
  opcoes: { valor: T; nome: string }[];
  aoMudar: (valor: T) => void;
  className?: string;
}) {
  return (
    <fieldset className={className}>
      <legend className="mb-1.5 font-medium">{icone ? <ComIcone nome={icone}>{rotulo}</ComIcone> : rotulo}</legend>
      <div className="inline-flex max-w-full flex-wrap gap-1 rounded-campo bg-ceu-claro p-1">
        {opcoes.map((o) => (
          <label
            key={o.valor}
            className="suave flex min-h-10 cursor-pointer items-center rounded-lg px-4 font-medium text-grafite hover:text-noite has-checked:bg-indigo-forte has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sol"
          >
            <input type="radio" name={nome} value={o.valor} checked={o.valor === valor} onChange={() => aoMudar(o.valor)} className="sr-only" />
            {o.nome}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
