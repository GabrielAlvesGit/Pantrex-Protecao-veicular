import type { Metadata } from "next";
import { Pagina } from "@/components/painel/pagina";
import { lerNomesDeMarcas } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { FormularioDaNegociacao } from "../formulario";

export const metadata: Metadata = { title: "Nova negociação" };

export default async function NovaNegociacao() {
  await exigirSessao();
  return (
    <Pagina icone="mais" titulo="Nova negociação" descricao="Com o nome, o celular e o veículo já dá para cotar. O resto você completa depois.">
      <FormularioDaNegociacao marcas={await lerNomesDeMarcas()} />
    </Pagina>
  );
}
