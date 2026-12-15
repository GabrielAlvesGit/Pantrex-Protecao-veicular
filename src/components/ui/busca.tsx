"use client";

import { useId, useState } from "react";
import { normalizar } from "@/domain/motor/basico";

export interface ItemDaBusca {
  code: string;
  name: string;
}

const LIMITE = 80;

/** Lista longa em que se acha digitando: marcas e modelos. Vale para mouse, dedo e teclado. */
export function Busca({
  rotulo, itens, escolhido, aoEscolher, carregando, disabled, erro, dica,
}: {
  rotulo: string;
  itens: ItemDaBusca[];
  escolhido: ItemDaBusca | null;
  aoEscolher: (item: ItemDaBusca) => void;
  carregando?: boolean;
  disabled?: boolean;
  erro?: string;
  dica?: string;
}) {
  const id = useId();
  const [digitado, setDigitado] = useState<string | null>(null);
  const [ativo, setAtivo] = useState(0);
  const aberta = digitado !== null && !disabled && !carregando;

  const palavras = (digitado ?? "").split(/\s+/).map(normalizar).filter(Boolean);
  const achados = aberta ? itens.filter((i) => palavras.every((p) => normalizar(i.name).includes(p))) : [];
  const visiveis = achados.slice(0, LIMITE);

  const escolher = (item: ItemDaBusca) => {
    setDigitado(null);
    aoEscolher(item);
  };
  const andar = (passo: number) => {
    const proximo = Math.min(Math.max(ativo + passo, 0), visiveis.length - 1);
    setAtivo(proximo);
    document.getElementById(`${id}-${proximo}`)?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {rotulo}
      </label>
      <input
        id={id}
        role="combobox"
        aria-expanded={aberta}
        aria-controls={`${id}-lista`}
        aria-activedescendant={aberta && visiveis.length ? `${id}-${ativo}` : undefined}
        aria-autocomplete="list"
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${id}-erro` : undefined}
        autoComplete="off"
        disabled={disabled}
        placeholder={carregando ? "Buscando…" : dica}
        value={digitado ?? escolhido?.name ?? ""}
        onFocus={(e) => {
          setDigitado("");
          setAtivo(0);
          e.currentTarget.scrollIntoView({ block: "nearest" });
        }}
        onClick={() => setDigitado((d) => d ?? "")}
        onBlur={() => setDigitado(null)}
        onChange={(e) => {
          setDigitado(e.target.value);
          setAtivo(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (aberta) andar(e.key === "ArrowDown" ? 1 : -1);
            else setDigitado("");
          } else if (e.key === "Enter" && aberta) {
            e.preventDefault();
            const item = visiveis[ativo];
            if (item) escolher(item);
          } else if (e.key === "Escape") {
            setDigitado(null);
          }
        }}
        className="min-h-11 w-full rounded-campo border border-[#8f919b] bg-papel px-3 placeholder:text-grafite hover:border-indigo aria-invalid:border-perigo disabled:bg-areia disabled:text-grafite"
      />
      {digitado === "" && escolhido && aberta && <p className="mt-1.5 text-sm text-grafite">Escolhido: {escolhido.name}</p>}
      {erro && !aberta && (
        <p id={`${id}-erro`} className="mt-1.5 text-sm font-medium text-perigo">
          {erro}
        </p>
      )}
      {aberta && (
        <ul
          id={`${id}-lista`}
          role="listbox"
          aria-label={rotulo}
          className="absolute inset-x-0 z-10 mt-1 max-h-72 overflow-y-auto rounded-campo border border-linha bg-papel py-1 shadow-[0_12px_32px_rgb(22_25_41/0.16)]"
        >
          {visiveis.map((item, i) => (
            <li
              key={item.code}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === ativo}
              // mousedown chega antes do blur, que fecharia a lista
              onMouseDown={(e) => {
                e.preventDefault();
                escolher(item);
              }}
              onMouseEnter={() => setAtivo(i)}
              className="flex min-h-11 cursor-pointer items-center px-3 py-2 aria-selected:bg-ceu-claro aria-selected:text-indigo-fundo"
            >
              {item.name}
            </li>
          ))}
          {achados.length > LIMITE && <li className="px-3 py-2 text-sm text-grafite">Digite mais um pouco para ver os outros {achados.length - LIMITE}.</li>}
          {achados.length === 0 && <li className="px-3 py-2 text-grafite">Nada com esse nome. Se não achar, digite à mão.</li>}
        </ul>
      )}
    </div>
  );
}
