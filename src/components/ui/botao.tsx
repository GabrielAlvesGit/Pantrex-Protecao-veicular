import Link from "next/link";
import type { ComponentProps } from "react";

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
  className,
  children,
  ...resto
}: ComponentProps<"button"> & { estilo?: Estilo; ocupado?: boolean }) {
  return (
    <button type="button" {...resto} disabled={ocupado || resto.disabled} aria-busy={ocupado || undefined} className={classe(estilo, className)}>
      {ocupado && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}

export function BotaoLink({ estilo = "principal", className, ...resto }: ComponentProps<typeof Link> & { estilo?: Estilo }) {
  return <Link {...resto} className={classe(estilo, className)} />;
}
