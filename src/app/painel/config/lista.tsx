import Link from "next/link";
import type { ReactNode } from "react";
import { Pagina } from "@/components/painel/pagina";
import { Aviso, Vazio } from "@/components/ui/aviso";
import { BotaoLink, LinkDeIcone } from "@/components/ui/botao";
import { Icone, type NomeDoIcone } from "@/components/ui/icone";

export interface ItemDaLista {
  id: string;
  nome: string;
  detalhe?: ReactNode;
  lado?: ReactNode;
  /** O que falta para o cadastro funcionar na cotação */
  alerta?: string;
  /** Outros botões da linha, depois do de editar */
  acoes?: ReactNode;
}

/** A mesma lista para todos os cadastros: o nome, o que importa saber e o que está faltando. */
export function Lista({ titulo, icone, descricao, novo, caminho, itens, salvo }: {
  titulo: string;
  icone: NomeDoIcone;
  descricao: string;
  novo: { rotulo: string; endereco: string };
  caminho: string;
  itens: ItemDaLista[];
  salvo?: string | string[];
}) {
  return (
    <Pagina titulo={titulo} icone={icone} descricao={descricao} acoes={<BotaoLink icone="mais" href={`${caminho}/${novo.endereco}`}>{novo.rotulo}</BotaoLink>}>
      {salvo && (
        <Aviso tom="sucesso" className="mb-6">
          <strong className="font-semibold">{salvo === "excluido" ? "Excluído." : "Salvo."}</strong>{" "}
          {caminho.endsWith("usuarios") ? "Já vale no próximo acesso." : "Vale para as próximas cotações. As que já foram geradas não mudam."}
        </Aviso>
      )}
      {itens.length === 0 ? (
        <Vazio titulo="Nada cadastrado ainda" />
      ) : (
        <ul data-tutorial="lista" className="divide-y divide-linha overflow-clip rounded-cartao border border-linha bg-papel">
          {itens.map(({ id, nome, detalhe, lado, alerta, acoes }) => (
            <li key={id} className="suave flex items-center gap-1 pr-3 hover:bg-nevoa">
              <Link
                href={`${caminho}/${id}`}
                className="group grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1 py-4 pr-3 pl-5 md:grid-cols-[auto_minmax(0,1fr)_auto]"
              >
                <span className="grid size-10 place-items-center rounded-full bg-ceu-claro text-indigo-forte"><Icone nome={icone} /></span>
                <span className="min-w-0">
                  <span className="font-semibold group-hover:text-indigo-forte">{nome}</span>
                  {detalhe && <span className="block text-grafite">{detalhe}</span>}
                  {alerta && (
                    <span className="mt-1 flex items-center gap-1.5 font-medium text-perigo">
                      <Icone nome="alerta" className="size-4" /> {alerta}
                    </span>
                  )}
                </span>
                {lado && <span className="dinheiro text-grafite max-md:col-start-2 md:text-right">{lado}</span>}
              </Link>
              <LinkDeIcone icone="editar" rotulo={`Editar ${nome}`} href={`${caminho}/${id}`} />
              {acoes}
            </li>
          ))}
        </ul>
      )}
    </Pagina>
  );
}
