"use client";

import { useTransition } from "react";
import { Botao } from "@/components/ui/botao";
import { Icone } from "@/components/ui/icone";
import { avisar, fazer } from "@/components/ui/toast";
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
  const [, iniciar] = useTransition();
  const registrar = (meio: Meio, sucesso: string) =>
    iniciar(async () => void (await fazer(() => marcarEnvio(cotacao, meio), sucesso)));

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link);
      registrar("link", "Link copiado. É só colar na conversa.");
    } catch {
      avisar(`O navegador não deixou copiar. O link é ${link}`);
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
        <a
          href={linkDoWhatsapp(celular, mensagem)}
          target="_blank"
          rel="noreferrer"
          onClick={() => registrar("whatsapp", "Envio registrado no histórico.")}
          className={`inline-flex min-h-11 items-center gap-2 rounded-full px-6 font-semibold ${emDestaque ? "bg-sol text-noite hover:bg-sol-claro" : "bg-indigo-forte text-white hover:bg-indigo-fundo"}`}
        >
          <Icone nome="conversa" /> Enviar pelo WhatsApp
        </a>
        <Botao estilo="secundario" icone="copiar" onClick={copiar}>Copiar link</Botao>
        <a href={link} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 px-2 font-semibold text-indigo-forte underline-offset-4 hover:underline">
          <Icone nome="ver" /> Ver proposta
        </a>
    </div>
  );
}
