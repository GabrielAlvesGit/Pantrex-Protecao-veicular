"use client";

import { Botao } from "@/components/ui/botao";
import { Entrada } from "@/components/ui/campo";
import { useFormulario } from "@/components/ui/formulario";
import { entrar } from "./acoes";

export function FormularioDeEntrada({ volta }: { volta: string }) {
  const { erros, enviando, form } = useFormulario(entrar);
  return (
    <form {...form} className="mt-8 space-y-5">
      <input type="hidden" name="volta" value={volta} />
      <Entrada rotulo="E-mail" icone="email" name="email" type="email" autoComplete="username" autoFocus erro={erros.email} />
      <Entrada rotulo="Senha" icone="senha" name="senha" type="password" autoComplete="current-password" erro={erros.senha} />
      <Botao type="submit" ocupado={enviando} className="w-full">
        Entrar
      </Botao>
    </form>
  );
}
