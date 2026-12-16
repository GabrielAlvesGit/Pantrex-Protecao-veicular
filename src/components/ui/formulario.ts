"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from "react";
import type { Retorno } from "@/lib/formulario";
import { avisar, fecharErros, tentar } from "./toast";

type Acao = (anterior: Retorno, dados: FormData) => Promise<Retorno>;

/**
 * Liga um formulário a uma Server Action sem perder o que foi digitado:
 * o envio direto por `action` limparia os campos quando volta um erro.
 * O erro de um campo some assim que a pessoa mexe nele. O geral aparece num aviso no canto.
 */
export function useFormulario(acao: Acao) {
  const [retorno, enviar, enviando] = useActionState((anterior: Retorno, dados: FormData) => tentar(() => acao(anterior, dados)), {});
  const [mexidos, setMexidos] = useState<{ retorno: Retorno; nomes: string[] }>({ retorno, nomes: [] });
  const ref = useRef<HTMLFormElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!retorno.seguir) return;
    // Voltar no navegador abre o que foi salvo, lido de novo do servidor, e não o formulário de antes.
    // Sem o estado do Next nesta entrada do histórico, ele recarrega a página ao voltar.
    History.prototype.replaceState.call(window.history, {}, "", retorno.seguir.voltar);
    router.push(retorno.seguir.para);
  }, [retorno, router]);

  useEffect(() => {
    if (!retorno.erros && !retorno.erro) return;
    const problemas = Object.values(retorno.erros ?? {});
    avisar(retorno.erro ?? (problemas.length === 1 ? problemas[0]! : `Confira os ${problemas.length} campos em vermelho.`));
    const alvo = ref.current?.querySelector<HTMLElement>("[aria-invalid=true]");
    alvo?.scrollIntoView({ block: "center" });
    alvo?.focus({ preventScroll: true });
  }, [retorno]);

  const corrigidos = mexidos.retorno === retorno ? mexidos.nomes : [];
  const erros: Record<string, string> = Object.fromEntries(
    Object.entries(retorno.erros ?? {}).filter(([nome]) => !corrigidos.includes(nome)),
  );

  return {
    retorno,
    erros,
    enviando: enviando || retorno.seguir !== undefined, // Salvou: ocupado até a próxima tela abrir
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
        fecharErros();
        const dados = new FormData(e.currentTarget, e.nativeEvent.submitter);
        startTransition(() => enviar(dados));
      },
    },
  };
}
