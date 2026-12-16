"use client";

import { useState, useTransition } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Botao } from "@/components/ui/botao";
import { AreaDeTexto } from "@/components/ui/campo";
import { Dialogo } from "@/components/ui/dialogo";
import { Icone } from "@/components/ui/icone";
import { ETAPAS, ORDEM_DAS_ETAPAS, type Etapa } from "@/domain/negociacao";
import type { Retorno } from "@/lib/formulario";

export type AcaoDeMover = (negociacao: string, para: Etapa, motivo?: string) => Promise<Retorno>;

/** Janela que pede o motivo antes de marcar como perdida. */
export function MotivoDaPerda({ cliente, aberto, aoFechar, aoConfirmar }: {
  cliente: string;
  aberto: boolean;
  aoFechar: () => void;
  aoConfirmar: (motivo: string) => Promise<Retorno>;
}) {
  const [erro, setErro] = useState("");
  const [enviando, iniciar] = useTransition();
  return (
    <Dialogo aberto={aberto} titulo="Por que a venda não saiu?" aoFechar={aoFechar}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const motivo = String(new FormData(e.currentTarget).get("motivo")).trim();
          if (motivo.length < 2) return setErro("Escreva o motivo da perda.");
          iniciar(async () => {
            const r = await aoConfirmar(motivo);
            const problema = r.erro ?? r.erros?.motivo ?? "";
            setErro(problema);
            if (!problema) aoFechar();
          });
        }}
      >
        <p className="mb-4 text-grafite">Fica no histórico de {cliente} e ajuda na próxima conversa.</p>
        <AreaDeTexto rotulo="Motivo" name="motivo" maxLength={300} autoFocus placeholder="Achou a adesão alta, fechou com outra empresa…" erro={erro || undefined} />
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Botao estilo="secundario" onClick={aoFechar}>Cancelar</Botao>
          <Botao type="submit" ocupado={enviando}>Marcar como perdida</Botao>
        </div>
      </form>
    </Dialogo>
  );
}

/** Troca de etapa sem arrastar: serve no celular e no teclado. */
export function MoverEtapa({ negociacao, cliente, etapa, mover, compacto }: {
  negociacao: string;
  cliente: string;
  etapa: Etapa;
  mover: AcaoDeMover;
  compacto?: boolean;
}) {
  const [perdendo, setPerdendo] = useState(false);
  const [erro, setErro] = useState("");
  const [movendo, iniciar] = useTransition();
  return (
    <>
      <label
        className={
          compacto
            ? "suave relative flex min-h-8 items-center gap-1 rounded-full border border-linha px-2 text-sm font-medium lg:text-xs text-indigo-forte hover:border-indigo has-focus-visible:outline-3 has-focus-visible:outline-sol max-lg:min-h-11 max-lg:px-4"
            : "flex flex-wrap items-center gap-3"
        }
      >
        {compacto ? (
          <>
            <span aria-hidden="true">{movendo ? "Movendo…" : "Mover"}</span>
            <Icone nome="mover" className="size-4" />
            <span className="sr-only">Etapa de {cliente}</span>
          </>
        ) : (
          <span className="font-medium">Etapa</span>
        )}
        <select
          value={etapa}
          disabled={movendo}
          onChange={(e) => {
            const para = e.target.value as Etapa;
            if (para === "perdida") return setPerdendo(true);
            iniciar(async () => setErro((await mover(negociacao, para)).erro ?? ""));
          }}
          className={
            compacto
              ? "absolute inset-0 w-full cursor-pointer opacity-0" // A lista do próprio aparelho abre por cima do botão
              : "min-h-11 rounded-campo border border-[#8f919b] bg-papel px-3 font-medium hover:border-indigo disabled:opacity-55"
          }
        >
          {ORDEM_DAS_ETAPAS.map((e) => <option key={e} value={e}>{ETAPAS[e]}</option>)}
        </select>
      </label>
      {erro && <Aviso tom="perigo" className="mt-2">{erro}</Aviso>}
      <MotivoDaPerda cliente={cliente} aberto={perdendo} aoFechar={() => setPerdendo(false)} aoConfirmar={(motivo) => mover(negociacao, "perdida", motivo)} />
    </>
  );
}
