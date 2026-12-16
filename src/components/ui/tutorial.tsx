"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Botao } from "./botao";
import { Dialogo } from "./dialogo";
import { Icone } from "./icone";

export interface Tela {
  nome: string;
  /** Os endereços em que estes passos valem */
  em: RegExp;
  /** Endereço fixo: a tela entra no tutorial completo. Sem ele, só dá para ver estando nela */
  rota?: string;
  passos: {
    /** O bloco com este data-tutorial ganha destaque. Se não estiver na tela, o texto aparece no meio */
    alvo: string;
    titulo: string;
    texto: string;
  }[];
}

type Item = Tela["passos"][number] & { tela: string; rota?: string };
type Estado = { fase: "fechado" | "escolhendo" } | { fase: "rodando"; itens: Item[]; i: number };

const FECHADO: Estado = { fase: "fechado" };
const VISTO = "pantrex-tutorial";

// Fora dos componentes, porque o tutorial completo atravessa as páginas
let estado: Estado = FECHADO;
const ouvintes = new Set<() => void>();
const trocar = (novo: Estado) => {
  estado = novo;
  for (const avisar of ouvintes) avisar();
};
const ouvir = (ouvinte: () => void) => {
  ouvintes.add(ouvinte);
  return () => void ouvintes.delete(ouvinte);
};

const fechar = () => trocar(FECHADO);
const emItens = (telas: Tela[]): Item[] => telas.flatMap(({ nome, rota, passos }) => passos.map((p) => ({ ...p, tela: nome, rota })));

function jaViu(chave: string): boolean {
  try {
    return window.localStorage.getItem(`${VISTO}-${chave}`) === "visto";
  } catch {
    return true; // Sem onde guardar, o convite voltaria em toda página
  }
}

function marcarVisto(chave: string) {
  try {
    window.localStorage.setItem(`${VISTO}-${chave}`, "visto");
  } catch {}
}

/**
 * Convida na primeira visita e mostra o passo a passo por cima da página.
 * `chave`: cada público tem o seu tutorial e vê o convite uma vez por navegador.
 */
export function Tutorial({ telas, chave, convite, className }: { telas: Tela[]; chave: string; convite: string; className: string }) {
  const caminho = usePathname();
  const router = useRouter();
  const agora = useSyncExternalStore(ouvir, () => estado, () => FECHADO);
  const visto = useSyncExternalStore(ouvir, () => jaViu(chave), () => true);
  const desta = telas.find((t) => t.em.test(caminho));

  const ir = (itens: Item[], i: number) => {
    const { rota } = itens[i]!;
    marcarVisto(chave);
    trocar({ fase: "rodando", itens, i });
    if (rota && rota !== caminho) router.push(rota);
  };
  const completo = () => ir(emItens(telas.filter((t) => t.rota)), 0);
  const soEsta = () => desta && ir(emItens([{ ...desta, rota: undefined }]), 0);
  const pular = () => {
    marcarVisto(chave);
    fechar();
  };

  if (agora.fase === "rodando") return <Passo itens={agora.itens} i={agora.i} ir={ir} />;

  return (
    <>
      {!visto && desta && agora.fase === "fechado" && (
        <section
          aria-label="Convite para o tutorial"
          className={`tutorial-chega fixed inset-x-4 z-40 mx-auto flex max-w-2xl flex-wrap items-center gap-x-5 gap-y-3 rounded-cartao border border-linha bg-papel p-4 text-noite shadow-[0_16px_40px_rgb(22_25_41/0.22)] sm:flex-nowrap print:hidden ${className}`}
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ceu-claro text-indigo-forte max-sm:hidden"><Icone nome="ajuda" /></span>
          <p className="min-w-0 flex-1 basis-60">
            <strong className="block font-semibold">Primeira vez por aqui?</strong>
            <span className="text-grafite">{convite}</span>
          </p>
          <div className="flex shrink-0 items-center gap-2 max-sm:w-full max-sm:justify-end">
            <Botao estilo="discreto" onClick={pular} className="px-3">Pular</Botao>
            <Botao onClick={completo}>Começar</Botao>
          </div>
        </section>
      )}
      <Dialogo aberto={agora.fase === "escolhendo"} titulo="Tutorial" aoFechar={() => estado.fase === "escolhendo" && fechar()}>
        <div className="grid gap-3">
          {desta && <Opcao titulo="Começar por esta tela" texto={`${desta.nome}, ${emPassos(desta.passos.length)}.`} aoEscolher={soEsta} />}
          <Opcao
            titulo="Ver o tutorial completo"
            texto={`Passa por todas as telas principais, ${emPassos(emItens(telas.filter((t) => t.rota)).length)}. Dá para sair quando quiser.`}
            aoEscolher={completo}
          />
        </div>
      </Dialogo>
    </>
  );
}

const emPassos = (n: number) => `em ${n} ${n === 1 ? "passo" : "passos"}`;

/** Abre a escolha entre esta tela e o tutorial completo. O <Tutorial> do layout cuida do resto. */
export function BotaoDoTutorial({ className }: { className: string }) {
  return (
    <button type="button" onClick={() => trocar({ fase: "escolhendo" })} className={`cursor-pointer ${className}`}>
      <Icone nome="ajuda" /> Tutorial
    </button>
  );
}

function Opcao({ titulo, texto, aoEscolher }: { titulo: string; texto: string; aoEscolher: () => void }) {
  return (
    <button type="button" onClick={aoEscolher} className="suave flex cursor-pointer items-center gap-4 rounded-cartao border border-linha p-4 text-left hover:border-indigo hover:bg-ceu-claro">
      <span className="min-w-0 flex-1">
        <strong className="block font-semibold">{titulo}</strong>
        <span className="text-grafite">{texto}</span>
      </span>
      <Icone nome="seguir" className="size-5 text-indigo-forte" />
    </button>
  );
}

const acharAlvo = (alvo: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-tutorial="${alvo}"]`)].find((e) => e.getClientRects().length > 0);

/** Escurece a página, deixa só o bloco do passo aceso e põe o texto ao lado dele. */
function Passo({ itens, i, ir }: { itens: Item[]; i: number; ir: (itens: Item[], i: number) => void }) {
  const { alvo, titulo, texto, tela } = itens[i]!;
  const janela = useRef<HTMLDialogElement>(null);
  const luz = useRef<HTMLDivElement>(null);
  const cartao = useRef<HTMLDivElement>(null);
  const avancar = useRef<HTMLButtonElement>(null);
  const ultimo = i === itens.length - 1;

  useEffect(() => {
    janela.current?.showModal();
    avancar.current?.focus({ preventScroll: true });
  }, []);

  // Segue o bloco quadro a quadro: a página pode ainda estar abrindo, rolando ou mudando de tamanho
  useEffect(() => {
    let quadro = 0;
    let rolou = false;
    const seguir = () => {
      quadro = requestAnimationFrame(seguir);
      const caixa = acharAlvo(alvo)?.getBoundingClientRect();
      if (caixa && !rolou) {
        rolou = true;
        const cabe = caixa.top >= 80 && caixa.bottom <= innerHeight - 16;
        const folga = caixa.height > innerHeight * 0.6 ? 96 : (innerHeight - caixa.height) / 2;
        if (!cabe) window.scrollTo({ top: window.scrollY + caixa.top - folga });
      }
      if (luz.current && cartao.current) posicionar(luz.current, cartao.current, caixa);
    };
    seguir();
    return () => cancelAnimationFrame(quadro);
  }, [alvo]);

  return (
    <dialog
      ref={janela}
      aria-label={`Tutorial: ${tela}`}
      onClose={fechar}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" && !ultimo) ir(itens, i + 1);
        if (e.key === "ArrowLeft" && i > 0) ir(itens, i - 1);
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-clip bg-transparent p-0 text-noite backdrop:bg-transparent"
    >
      <div
        ref={luz}
        aria-hidden="true"
        className="fixed rounded-cartao shadow-[0_0_0_3px_var(--color-sol),0_0_0_200vmax_rgb(22_25_41/0.62)] transition-[top,left,width,height] duration-200"
      />
      <div ref={cartao} className="fixed w-[min(24rem,calc(100vw-2rem))] rounded-cartao bg-papel p-5 shadow-[0_16px_40px_rgb(22_25_41/0.3)] transition-[top,left] duration-200">
        <div aria-hidden="true" className="flex gap-1">
          {itens.map((_, n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= i ? "bg-indigo-forte" : "bg-ceu-claro"}`} />)}
        </div>
        <div aria-live="polite" className="mt-4">
          <p className="text-sm font-semibold text-indigo-forte">{tela}, {i + 1} de {itens.length}</p>
          <h2 className="mt-1 text-xl font-bold">{titulo}</h2>
          <p className="mt-1.5 text-grafite">{texto}</p>
        </div>
        <div className="mt-5 flex items-center gap-2">
          {!ultimo && <Botao estilo="discreto" onClick={fechar}>Pular</Botao>}
          {i > 0 && <Botao estilo="secundario" onClick={() => ir(itens, i - 1)} className="ml-auto">Voltar</Botao>}
          <Botao ref={avancar} onClick={() => (ultimo ? fechar() : ir(itens, i + 1))} className={i > 0 ? "" : "ml-auto"}>
            {ultimo ? "Concluir" : "Avançar"}
          </Botao>
        </div>
      </div>
    </dialog>
  );
}

const MARGEM = 16;
const entre = (valor: number, minimo: number, maximo: number) => Math.max(minimo, Math.min(valor, maximo));
const px = (n: number) => `${Math.round(n)}px`;

/** O texto fica embaixo do bloco; se não couber, em cima, ao lado ou no pé da tela. */
function posicionar(luz: HTMLElement, cartao: HTMLElement, caixa?: DOMRect) {
  const { offsetWidth: largura, offsetHeight: altura } = cartao;
  const [tela, pe] = [document.documentElement.clientWidth, innerHeight];
  const visivel = caixa && caixa.bottom > 0 && caixa.top < pe;

  const [x1, x2] = visivel ? [Math.max(caixa.left - 8, 4), Math.min(caixa.right + 8, tela - 4)] : [tela / 2, tela / 2];
  const [y1, y2] = visivel ? [Math.max(caixa.top - 8, 4), Math.min(caixa.bottom + 8, pe - 4)] : [pe / 2, pe / 2];
  Object.assign(luz.style, { left: px(x1), top: px(y1), width: px(x2 - x1), height: px(y2 - y1) });

  let esquerda = entre(x1, MARGEM, tela - largura - MARGEM);
  let topo = pe - altura - MARGEM;
  if (!visivel) {
    esquerda = (tela - largura) / 2;
    topo = (pe - altura) / 2;
  } else if (y2 + MARGEM + altura <= pe - MARGEM) topo = y2 + MARGEM;
  else if (y1 - MARGEM - altura >= MARGEM) topo = y1 - MARGEM - altura;
  else if (x2 + MARGEM + largura <= tela - MARGEM) [esquerda, topo] = [x2 + MARGEM, entre(y1, MARGEM, topo)];
  else if (x1 - MARGEM - largura >= MARGEM) [esquerda, topo] = [x1 - MARGEM - largura, entre(y1, MARGEM, topo)];
  Object.assign(cartao.style, { left: px(esquerda), top: px(topo) });
}
