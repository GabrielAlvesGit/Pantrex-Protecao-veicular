"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Botao, BotaoLink } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { useFormulario } from "@/components/ui/formulario";
import { tentar } from "@/components/ui/toast";
import type { Retorno } from "@/lib/formulario";
import { excluir } from "./acoes";

/** O que todo cadastro tem em volta dos campos: erros, salvar, cancelar e excluir com confirmação. */
export function Moldura({ acao, voltar, exclusao, impedido, children }: {
  acao: (anterior: Retorno, dados: FormData) => Promise<Retorno>;
  voltar: string;
  exclusao?: { cadastro: string; id: string; nome: string; consequencia: string };
  impedido?: boolean;
  children: (erros: Record<string, string>) => ReactNode;
}) {
  const { erros, enviando, form } = useFormulario(acao);
  // Erro de item dentro de uma lista não tem um campo só para aparecer
  const gerais = [...new Set(Object.entries(erros).flatMap(([campo, mensagem]) => (campo.includes(".") ? [mensagem] : [])))];

  return (
    <form {...form} data-tutorial="formulario" className="space-y-8">
      <div className="space-y-8 rounded-cartao border border-linha bg-papel p-5 md:p-8">{children(erros)}</div>
      {gerais.length > 0 && <Aviso tom="perigo">{gerais.join(" ")}</Aviso>}
      <div className="flex flex-wrap items-center gap-3 border-t border-linha pt-6">
        <Botao type="submit" icone="visto" ocupado={enviando} disabled={impedido}>Salvar</Botao>
        <BotaoLink estilo="secundario" href={voltar}>Cancelar</BotaoLink>
        {exclusao && <Excluir {...exclusao} />}
      </div>
    </form>
  );
}

function Excluir({ cadastro, id, nome, consequencia }: { cadastro: string; id: string; nome: string; consequencia: string }) {
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState("");
  const [excluindo, iniciar] = useTransition();
  return (
    <div className="sm:ml-auto">
      <Botao estilo="perigo" icone="excluir" onClick={() => setAberto(true)}>Excluir</Botao>
      <Dialogo aberto={aberto} titulo={`Excluir ${nome}?`} aoFechar={() => setAberto(false)}>
        <p>{consequencia}</p>
        {erro && <Aviso tom="perigo" className="mt-4">{erro}</Aviso>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Botao estilo="secundario" onClick={() => setAberto(false)}>Manter</Botao>
          <Botao estilo="perigo" ocupado={excluindo} onClick={() => iniciar(async () => setErro((await tentar(() => excluir(cadastro, id))).erro ?? ""))}>
            Excluir
          </Botao>
        </div>
      </Dialogo>
    </div>
  );
}

/** Várias escolhas à vista, com um detalhe opcional em cada uma. */
export function Marcar({ rotulo, name, opcoes, inicial, erro, ajuda, colunas = "sm:grid-cols-2 lg:grid-cols-3" }: {
  rotulo: string;
  name: string;
  opcoes: { valor: string; nome: string; detalhe?: string }[];
  inicial: string[];
  erro?: string;
  ajuda?: string;
  colunas?: string;
}) {
  return (
    <fieldset aria-invalid={erro ? true : undefined} tabIndex={-1}>
      <legend className="font-medium">{rotulo}</legend>
      {ajuda && <p className="text-sm text-grafite">{ajuda}</p>}
      {erro && <p role="alert" className="mt-1 text-sm font-medium text-perigo">{erro}</p>}
      <div className={`mt-2 grid gap-x-6 ${colunas}`}>
        {opcoes.map((o) => (
          <label key={o.valor} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-campo px-2 hover:bg-ceu-claro">
            <input type="checkbox" name={name} value={o.valor} defaultChecked={inicial.includes(o.valor)} className="size-5 shrink-0 accent-indigo-forte" />
            <span>
              {o.nome}
              {o.detalhe && <span className="text-sm text-grafite"> {o.detalhe}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
