"use client";

import { useState, useTransition } from "react";
import { Botao } from "@/components/ui/botao";
import { linkDoWhatsapp } from "@/lib/formato";
import type { Retorno } from "@/lib/formulario";

type Meio = "whatsapp" | "link";

/** Abre o WhatsApp do cliente com a mensagem pronta, ou copia o link. Os dois ficam no histórico (RF13). */
export function EnviarProposta({ cotacao, link, celular, mensagem, marcarEnvio, emDestaque }: {
  cotacao: string;
  link: string;
  celular: string;
  mensagem: string;
  marcarEnvio: (cotacao: string, meio: Meio) => Promise<Retorno>;
  emDestaque?: boolean;
}) {
  const [recado, setRecado] = useState("");
  const [, iniciar] = useTransition();
  const registrar = (meio: Meio, sucesso: string) =>
    iniciar(async () => setRecado((await marcarEnvio(cotacao, meio)).erro ?? sucesso));

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link);
      registrar("link", "Link copiado. É só colar na conversa.");
    } catch {
      setRecado(`O navegador não deixou copiar. O link é ${link}`);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <a
          href={linkDoWhatsapp(celular, mensagem)}
          target="_blank"
          rel="noreferrer"
          onClick={() => registrar("whatsapp", "Envio registrado no histórico.")}
          className={`inline-flex min-h-11 items-center rounded-full px-6 font-semibold ${emDestaque ? "bg-sol text-noite hover:bg-sol-claro" : "bg-indigo-forte text-white hover:bg-indigo-fundo"}`}
        >
          Enviar pelo WhatsApp
        </a>
        <Botao estilo="secundario" onClick={copiar}>Copiar link</Botao>
        <a href={link} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center px-2 font-semibold text-indigo-forte underline-offset-4 hover:underline">
          Ver proposta
        </a>
      </div>
      <p aria-live="polite" className="mt-2 text-sm break-words text-grafite empty:hidden">{recado}</p>
    </div>
  );
}
