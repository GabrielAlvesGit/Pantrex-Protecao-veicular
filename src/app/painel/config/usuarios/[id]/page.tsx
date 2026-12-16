import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pagina } from "@/components/painel/pagina";
import { listarPerfis } from "@/infrastructure/supabase/cadastros";
import { lerConfiguracao } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { FormularioDoUsuario } from "../../formularios";

export const metadata: Metadata = { title: "Usuário" };

export default async function Usuario({ params }: PageProps<"/painel/config/usuarios/[id]">) {
  const eu = await exigirSessao("admin");
  const [{ id }, perfis, { bases }] = await Promise.all([params, listarPerfis(), lerConfiguracao()]);
  const usuario = perfis.find((p) => p.id === id);
  if (!usuario && id !== "novo") notFound();
  return (
    <Pagina icone="usuarios" titulo={usuario?.nome ?? "Novo usuário"}>
      <FormularioDoUsuario usuario={usuario} bases={bases} souEu={usuario?.id === eu.id} />
    </Pagina>
  );
}
