"use client";

import { startTransition, useActionState, useState } from "react";
import type { CasoConferido } from "@/application/conferencia";
import { Aviso } from "@/components/ui/aviso";
import { Botao } from "@/components/ui/botao";
import { AreaDeTexto } from "@/components/ui/campo";
import { tentar } from "@/components/ui/toast";
import { conferirColados, type Resposta } from "./acoes";

export function ColarCasos({ exemplo }: { exemplo: string }) {
  const [json, setJson] = useState("");
  const [{ erro, casos }, conferir, conferindo] = useActionState((_: Resposta, dados: FormData): Promise<Resposta> => tentar(() => conferirColados(dados)), {});
  return (
    <>
      <form
        className="max-w-3xl"
        onSubmit={(e) => {
          e.preventDefault();
          const dados = new FormData(e.currentTarget);
          startTransition(() => conferir(dados));
        }}
      >
        <AreaDeTexto
          rotulo="Casos em JSON"
          name="json"
          rows={8}
          spellCheck={false}
          value={json}
          onChange={(e) => setJson(e.target.value)}
          erro={erro}
          ajuda="Um caso, uma lista ou só a entrada, no formato do dados.json. Sem o esperado, a tela mostra o que o sistema calculou."
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Botao type="submit" ocupado={conferindo}>Conferir</Botao>
          <Botao estilo="discreto" onClick={() => setJson(exemplo)}>Preencher com um exemplo</Botao>
        </div>
      </form>
      {casos && !conferindo && <div className="mt-8"><Casos casos={casos} /></div>}
    </>
  );
}

export function Casos({ casos }: { casos: CasoConferido[] }) {
  const comparados = casos.filter((c) => c.bate !== null);
  const certos = comparados.filter((c) => c.bate).length;
  return (
    <>
      {comparados.length > 0 && (
        <Aviso tom={certos === comparados.length ? "sucesso" : "perigo"} className="mb-4">
          <strong className="font-semibold">{certos} de {comparados.length}</strong> {comparados.length === 1 ? "caso bate" : "casos batem"} ao centavo.
        </Aviso>
      )}
      <ul className="divide-y divide-linha overflow-clip rounded-cartao border border-linha bg-papel">
        {casos.map((c, i) => (
          <li key={`${c.id}-${i}`}>
            <details open={c.bate === false}>
              <summary className="flex min-h-14 cursor-pointer items-center gap-x-4 px-5 py-3 hover:bg-nevoa">
                <span className="dinheiro w-10 shrink-0 font-semibold">{c.id}</span>
                <span className="min-w-0 flex-1">{c.titulo}</span>
                {c.bate !== null && <span className={`shrink-0 font-semibold ${c.bate ? "text-sucesso" : "text-perigo"}`}>{c.bate ? "Bate" : "Não bate"}</span>}
              </summary>
              <div className="space-y-4 px-2 pb-5">
                {c.diferencas.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="dinheiro w-full max-w-3xl text-left">
                      <thead className="text-sm text-grafite">
                        <tr className="*:py-2 *:pr-6 *:font-medium"><th scope="col">Campo</th><th scope="col">Esperado</th><th scope="col">O sistema calculou</th></tr>
                      </thead>
                      <tbody className="divide-y divide-linha">
                        {c.diferencas.map((d) => (
                          <tr key={d.campo} className="*:py-2 *:pr-6"><td>{d.campo}</td><td>{d.esperado}</td><td className="font-semibold text-perigo">{d.obtido}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <pre tabIndex={0} aria-label={`Resultado calculado do caso ${c.id}`} className="max-h-96 overflow-auto rounded-cartao bg-nevoa p-4 text-sm">{c.obtido}</pre>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
