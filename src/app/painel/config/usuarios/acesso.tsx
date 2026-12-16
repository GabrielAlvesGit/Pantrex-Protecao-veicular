"use client";

import { useState, useTransition } from "react";
import { Botao, BotaoDeIcone } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { fazer } from "@/components/ui/toast";
import { mudarAcesso } from "../acoes";

/** Tira ou devolve o acesso direto na lista. Tirar pede confirmação, porque a pessoa cai na hora. */
export function Acesso({ id, nome, ativo, souEu }: { id: string; nome: string; ativo: boolean; souEu: boolean }) {
  const [confirmando, setConfirmando] = useState(false);
  const [mudando, iniciar] = useTransition();
  const mudar = () =>
    iniciar(async () => {
      await fazer(() => mudarAcesso(id, !ativo), ativo ? `${nome} não entra mais no sistema.` : `${nome} já pode entrar de novo.`);
      setConfirmando(false);
    });

  return (
    <>
      <BotaoDeIcone
        icone={ativo ? "tirarAcesso" : "devolverAcesso"}
        rotulo={souEu ? "Você não pode tirar o próprio acesso" : ativo ? `Tirar o acesso de ${nome}` : `Devolver o acesso a ${nome}`}
        tom={ativo ? "perigo" : "sucesso"}
        disabled={souEu || mudando}
        onClick={() => (ativo ? setConfirmando(true) : mudar())}
      />
      <Dialogo aberto={confirmando} titulo={`Tirar o acesso de ${nome}?`} aoFechar={() => setConfirmando(false)}>
        <p>A pessoa sai na hora e não consegue mais entrar. As negociações dela continuam guardadas, e você pode devolver o acesso quando quiser.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Botao estilo="secundario" onClick={() => setConfirmando(false)}>Cancelar</Botao>
          <Botao estilo="perigo" icone="tirarAcesso" ocupado={mudando} onClick={mudar}>Tirar o acesso</Botao>
        </div>
      </Dialogo>
    </>
  );
}
