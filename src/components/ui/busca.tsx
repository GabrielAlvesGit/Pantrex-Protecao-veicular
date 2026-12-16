"use client";

import { useId, useState } from "react";
import { normalizar } from "@/domain/motor/basico";
import { Icone, type NomeDoIcone } from "./icone";

export interface ItemDaBusca {
  code: string;
  name: string;
}

const LIMITE = 80;

interface Comum {
  rotulo: string;
  icone?: NomeDoIcone;
  erro?: string;
  dica?: string;
  disabled?: boolean;
}

/** Lista longa em que se acha digitando: marcas e modelos da FIPE. Só vale o que está na lista. */
export function Busca({ itens, escolhido, aoEscolher, carregando, dica, ...comum }: Comum & {
  itens: ItemDaBusca[];
  escolhido: ItemDaBusca | null;
  aoEscolher: (item: ItemDaBusca) => void;
  carregando?: boolean;
}) {
  const [digitado, setDigitado] = useState<string | null>(null);
  return (
    <CampoComLista
      {...comum}
      dica={carregando ? "Buscando…" : dica}
      itens={itens}
      aberta={digitado !== null && !carregando}
      texto={digitado ?? escolhido?.name ?? ""}
      filtro={digitado ?? ""}
      vazio="Nada com esse nome. Se não achar, digite à mão."
      nota={digitado === "" && escolhido ? `Escolhido: ${escolhido.name}` : undefined}
      aoAbrir={() => setDigitado((d) => d ?? "")}
      aoFechar={() => setDigitado(null)}
      aoDigitar={setDigitado}
      aoEscolher={(item) => {
        setDigitado(null);
        aoEscolher(item);
      }}
    />
  );
}

/** Texto livre com sugestões: dá para escolher da lista ou escrever o que não está nela. */
export function Sugestoes({ name, valor, aoMudar, opcoes, ...comum }: Comum & {
  name: string;
  valor: string;
  aoMudar: (valor: string) => void;
  opcoes: string[];
  ajuda?: string;
}) {
  const [aberta, setAberta] = useState(false);
  const [filtro, setFiltro] = useState("");
  return (
    <CampoComLista
      {...comum}
      name={name}
      itens={opcoes.map((o) => ({ code: o, name: o }))}
      aberta={aberta}
      texto={valor}
      filtro={filtro}
      vazio={`“${valor}” não está na lista. Pode seguir assim mesmo.`}
      aoAbrir={() => {
        setFiltro(""); // Ao abrir, mostra todas, mesmo com uma já escolhida
        setAberta(true);
      }}
      aoFechar={() => setAberta(false)}
      aoDigitar={(texto) => {
        aoMudar(texto);
        setFiltro(texto);
        setAberta(true);
      }}
      aoEscolher={(item) => {
        aoMudar(item.name);
        setAberta(false);
      }}
    />
  );
}

/** O campo e a lista que abre embaixo dele. Vale para mouse, dedo e teclado. */
function CampoComLista({ rotulo, icone, erro, ajuda, dica, disabled, name, itens, aberta: pediu, texto, filtro, vazio, nota, aoAbrir, aoFechar, aoDigitar, aoEscolher }: Comum & {
  ajuda?: string;
  name?: string;
  itens: ItemDaBusca[];
  aberta: boolean;
  texto: string;
  filtro: string;
  vazio: string;
  nota?: string;
  aoAbrir: () => void;
  aoFechar: () => void;
  aoDigitar: (texto: string) => void;
  aoEscolher: (item: ItemDaBusca) => void;
}) {
  const id = useId();
  const [ativo, setAtivo] = useState(0);
  const aberta = pediu && !disabled;

  const palavras = filtro.split(/\s+/).map(normalizar).filter(Boolean);
  const achados = aberta ? itens.filter((i) => palavras.every((p) => normalizar(i.name).includes(p))) : [];
  const visiveis = achados.slice(0, LIMITE);
  const embaixo = erro ?? (aberta ? nota : undefined) ?? ajuda;

  const andar = (passo: number) => {
    const proximo = Math.min(Math.max(ativo + passo, 0), visiveis.length - 1);
    setAtivo(proximo);
    document.getElementById(`${id}-${proximo}`)?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-1.5 font-medium">
        {icone && <Icone nome={icone} className="size-4 text-indigo" />}
        {rotulo}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          role="combobox"
          aria-expanded={aberta}
          aria-controls={`${id}-lista`}
          aria-activedescendant={aberta && visiveis.length ? `${id}-${ativo}` : undefined}
          aria-autocomplete="list"
          aria-invalid={erro ? true : undefined}
          aria-describedby={embaixo ? `${id}-nota` : undefined}
          autoComplete="off"
          disabled={disabled}
          placeholder={dica}
          value={texto}
          onFocus={(e) => {
            aoAbrir();
            setAtivo(0);
            e.currentTarget.scrollIntoView({ block: "nearest" });
          }}
          onClick={() => aberta || aoAbrir()}
          onBlur={aoFechar}
          onChange={(e) => {
            aoDigitar(e.target.value);
            setAtivo(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (aberta) andar(e.key === "ArrowDown" ? 1 : -1);
              else aoAbrir();
            } else if (e.key === "Enter" && aberta) {
              e.preventDefault();
              const item = visiveis[ativo];
              if (item) aoEscolher(item);
              else aoFechar();
            } else if (e.key === "Escape") {
              aoFechar();
            }
          }}
          className="min-h-11 w-full rounded-campo border border-[#8f919b] bg-papel bg-(image:--seta) bg-size-[1.25rem] bg-position-[right_0.75rem_center] bg-no-repeat pr-10 pl-3 placeholder:text-grafite hover:border-indigo aria-invalid:border-perigo disabled:bg-nevoa disabled:text-grafite"
        />
        {aberta && (
          <ul
            id={`${id}-lista`}
            role="listbox"
            aria-label={`Opções de ${rotulo}`}
            className="lista-aberta absolute inset-x-0 top-full z-10 max-h-72 overflow-y-auto scrollbar-thin"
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
                  aoEscolher(item);
                }}
                onMouseEnter={() => setAtivo(i)}
                className="flex min-h-10 cursor-pointer items-center rounded-lg px-3 py-2 aria-selected:bg-ceu-claro aria-selected:text-indigo-fundo"
              >
                {item.name}
              </li>
            ))}
            {achados.length > LIMITE && <li className="px-3 py-2 text-sm text-grafite">Digite mais um pouco para ver os outros {achados.length - LIMITE}.</li>}
            {achados.length === 0 && <li className="px-3 py-2 text-grafite">{vazio}</li>}
          </ul>
        )}
      </div>
      {embaixo && (
        <p id={`${id}-nota`} className={`mt-1.5 text-sm ${erro ? "font-medium text-perigo" : "text-grafite"}`}>
          {embaixo}
        </p>
      )}
    </div>
  );
}
