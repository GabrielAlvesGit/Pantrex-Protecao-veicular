import Link from "next/link";
import type { ComponentProps } from "react";
import { Icone, type NomeDoIcone } from "./icone";

const BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full text-center font-semibold disabled:cursor-not-allowed disabled:opacity-55";

const ESTILOS = {
  principal: "bg-indigo-forte px-6 text-white hover:bg-indigo-fundo",
  /** Uma por tela: a ação que faz a venda andar */
  destaque: "bg-sol px-6 text-noite hover:bg-sol-claro",
  secundario: "border border-linha bg-papel px-5 text-noite hover:border-indigo hover:text-indigo-forte",
  discreto: "px-2 text-indigo-forte underline-offset-4 hover:underline",
  perigo: "border border-linha bg-papel px-5 text-perigo hover:border-perigo hover:bg-perigo-claro",
};

type Estilo = keyof typeof ESTILOS;

const classe = (estilo: Estilo, extra = "") => `${BASE} ${ESTILOS[estilo]} ${extra}`;

export function Botao({
  estilo = "principal",
  ocupado,
  icone,
  className,
  children,
  ...resto
}: ComponentProps<"button"> & { estilo?: Estilo; ocupado?: boolean; icone?: NomeDoIcone }) {
  return (
    <button type="button" {...resto} disabled={ocupado || resto.disabled} aria-busy={ocupado || undefined} className={classe(estilo, className)}>
      {ocupado ? (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        icone && <Icone nome={icone} />
      )}
      {children}
    </button>
  );
}

export function BotaoLink({ estilo = "principal", icone, className, children, ...resto }: ComponentProps<typeof Link> & { estilo?: Estilo; icone?: NomeDoIcone }) {
  return (
    <Link {...resto} className={classe(estilo, className)}>
      {icone && <Icone nome={icone} />}
      {children}
    </Link>
  );
}

const SO_ICONE = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full disabled:cursor-not-allowed disabled:opacity-35";
const TONS = {
  principal: "text-indigo-forte hover:bg-ceu-claro",
  perigo: "text-perigo hover:bg-perigo-claro",
  sucesso: "text-sucesso hover:bg-sucesso-claro",
};

/** Só o desenho à vista. O rótulo aparece ao parar o mouse e é lido em voz alta. */
export function BotaoDeIcone({ icone, rotulo, tom = "principal", ...resto }: ComponentProps<"button"> & { icone: NomeDoIcone; rotulo: string; tom?: keyof typeof TONS }) {
  return (
    <button type="button" {...resto} aria-label={rotulo} title={rotulo} className={`${SO_ICONE} ${TONS[tom]}`}>
      <Icone nome={icone} />
    </button>
  );
}

export function LinkDeIcone({ icone, rotulo, href }: { icone: NomeDoIcone; rotulo: string; href: string }) {
  return (
    <Link href={href} aria-label={rotulo} title={rotulo} className={`${SO_ICONE} ${TONS.principal}`}>
      <Icone nome={icone} />
    </Link>
  );
}
