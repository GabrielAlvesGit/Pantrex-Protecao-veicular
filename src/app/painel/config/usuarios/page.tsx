import type { Metadata } from "next";
import { listarPerfis } from "@/infrastructure/supabase/cadastros";
import { lerConfiguracao } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { Lista } from "../lista";
import { Acesso } from "./acesso";

export const metadata: Metadata = { title: "Usuários" };

export default async function Usuarios({ searchParams }: PageProps<"/painel/config/usuarios">) {
  const eu = await exigirSessao("admin");
  const [{ salvo }, perfis, { bases }] = await Promise.all([searchParams, listarPerfis(), lerConfiguracao()]);
  return (
    <Lista
      titulo="Usuários"
      icone="usuarios"
      descricao="Quem entra no sistema, por qual base vende e o que pode fazer."
      novo={{ rotulo: "Novo usuário", endereco: "novo" }}
      caminho="/painel/config/usuarios"
      salvo={salvo}
      itens={perfis.map((p) => ({
        id: p.id,
        nome: p.nome,
        detalhe: p.email,
        lado: (
          <>
            <span className="block">{p.papel === "admin" ? "Administrador" : "Vendedor"}</span>
            {bases.find((b) => b.id === p.base_id)?.nome ?? p.base_id}
          </>
        ),
        alerta: p.ativo ? undefined : "Sem acesso",
        acoes: <Acesso id={p.id} nome={p.nome} ativo={p.ativo} souEu={p.id === eu.id} />,
      }))}
    />
  );
}
