import type { Metadata } from "next";
import { conferirCasos } from "@/application/conferencia";
import { Pagina } from "@/components/painel/pagina";
import { casosOficiais } from "@/infrastructure/dados/casos";
import { fontesDePreco } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { Casos, ColarCasos } from "./casos";

export const metadata: Metadata = { title: "Conferência" };

export default async function Conferencia() {
  await exigirSessao("admin");
  const casos = await conferirCasos(fontesDePreco, casosOficiais);
  return (
    <Pagina icone="conferencia" titulo="Conferência" descricao="Cotações com resultado conhecido, calculadas agora com as tabelas que estão no sistema. Use depois de mudar preços.">
      <h2 className="mb-4 text-2xl font-bold">Os 10 casos de referência</h2>
      <div data-tutorial="casos"><Casos casos={casos} /></div>
      <p className="mt-4 max-w-2xl text-grafite">
        Eles usam a data 14/12/2026. Se você mudar uma tabela que valia nesse dia, o caso daquela regional deixa de bater, e está certo: o preço mudou.
      </p>

      <h2 className="mt-14 mb-4 text-2xl font-bold">Conferir outros casos</h2>
      <ColarCasos exemplo={JSON.stringify(casosOficiais[9], null, 2)} />
    </Pagina>
  );
}
