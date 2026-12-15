"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from "react";
import type { Retorno } from "@/lib/formulario";

type Acao = (anterior: Retorno, dados: FormData) => Promise<Retorno>;

/**
 * Liga um formulário a uma Server Action sem perder o que foi digitado:
 * o envio direto por `action` limparia os campos quando volta um erro.
 * O erro de um campo some assim que a pessoa mexe nele.
 */
export function useFormulario(acao: Acao) {
  const [retorno, enviar, enviando] = useActionState(acao, {});
  const [mexidos, setMexidos] = useState<{ retorno: Retorno; nomes: string[] }>({ retorno, nomes: [] });
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!retorno.erros && !retorno.erro) return;
    const alvo = ref.current?.querySelector<HTMLElement>("[aria-invalid=true]");
    (alvo ?? ref.current?.querySelector("[role=alert]"))?.scrollIntoView({ block: "center" });
    alvo?.focus({ preventScroll: true });
  }, [retorno]);

  const corrigidos = mexidos.retorno === retorno ? mexidos.nomes : [];
  const erros: Record<string, string> = Object.fromEntries(
    Object.entries(retorno.erros ?? {}).filter(([nome]) => !corrigidos.includes(nome)),
  );

  return {
    retorno,
    erros,
    enviando,
    form: {
      ref,
      action: enviar,
      noValidate: true,
      onChange: (e: ChangeEvent<HTMLFormElement>) => {
        const nome = (e.target as unknown as HTMLInputElement).name;
        if (nome && retorno.erros?.[nome]) setMexidos({ retorno, nomes: [...corrigidos, nome] });
      },
      onSubmit: (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget, e.nativeEvent.submitter);
        startTransition(() => enviar(dados));
      },
    },
  };
}
