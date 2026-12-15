"use client";

import { Botao, BotaoLink } from "@/components/ui/botao";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">Esta tela não carregou</h1>
      <p className="mt-3 text-grafite">Pode ter sido a conexão. O que você já salvou continua guardado.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Botao onClick={reset}>Tentar de novo</Botao>
        <BotaoLink estilo="secundario" href="/painel">Ir para o início</BotaoLink>
      </div>
    </div>
  );
}
