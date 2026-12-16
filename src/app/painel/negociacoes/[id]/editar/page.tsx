import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pagina } from "@/components/painel/pagina";
import { lerNegociacao, lerNomesDeMarcas } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { FormularioDaNegociacao } from "../../formulario";

export const metadata: Metadata = { title: "Editar negociação" };

export default async function EditarNegociacao({ params }: PageProps<"/painel/negociacoes/[id]/editar">) {
  await exigirSessao();
  const [negociacao, marcas] = await Promise.all([lerNegociacao((await params).id), lerNomesDeMarcas()]);
  if (!negociacao) notFound();
  return (
    <Pagina icone="editar" titulo={negociacao.cliente_nome} descricao="As cotações já geradas não mudam. Para usar os dados novos, faça outra cotação.">
      <FormularioDaNegociacao negociacao={negociacao} marcas={marcas} />
    </Pagina>
  );
}
