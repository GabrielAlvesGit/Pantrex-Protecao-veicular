import Link from "next/link";
import type { ReactNode } from "react";
import { Pagina } from "@/components/painel/pagina";
import { Aviso, Vazio } from "@/components/ui/aviso";
import { BotaoLink } from "@/components/ui/botao";

export interface ItemDaLista {
  id: string;
  nome: string;
  detalhe?: ReactNode;
  lado?: ReactNode;
  /** O que falta para o cadastro funcionar na cotação */
  alerta?: string;
}

/** A mesma lista para todos os cadastros: o nome, o que importa saber e o que está faltando. */
export function Lista({ titulo, descricao, novo, caminho, itens, salvo }: {
  titulo: string;
  descricao: string;
  novo: { rotulo: string; endereco: string };
  caminho: string;
  itens: ItemDaLista[];
  salvo?: string | string[];
}) {
  return (
    <Pagina titulo={titulo} descricao={descricao} acoes={<BotaoLink href={`${caminho}/${novo.endereco}`}>{novo.rotulo}</BotaoLink>}>
      {salvo && (
        <Aviso tom="sucesso" className="mb-6">
          <strong className="font-semibold">{salvo === "excluido" ? "Excluído." : "Salvo."}</strong>{" "}
          {caminho.endsWith("usuarios") ? "Já vale no próximo acesso." : "Vale para as próximas cotações. As que já foram geradas não mudam."}
        </Aviso>
      )}
      {itens.length === 0 ? (
        <Vazio titulo="Nada cadastrado ainda" />
      ) : (
        <ul className="divide-y divide-linha overflow-clip rounded-cartao border border-linha bg-papel">
          {itens.map(({ id, nome, detalhe, lado, alerta }) => (
            <li key={id}>
              <Link href={`${caminho}/${id}`} className="group grid items-center gap-x-8 gap-y-1 px-5 py-4 hover:bg-nevoa md:grid-cols-[minmax(0,1fr)_auto]">
                <span className="min-w-0">
                  <span className="font-semibold group-hover:text-indigo-forte">{nome}</span>
                  {detalhe && <span className="block text-grafite">{detalhe}</span>}
                  {alerta && <span className="mt-1 block font-medium text-perigo">{alerta}</span>}
                </span>
                {lado && <span className="dinheiro text-grafite md:text-right">{lado}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Pagina>
  );
}
