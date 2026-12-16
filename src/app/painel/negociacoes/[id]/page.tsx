import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MoverEtapa } from "@/components/painel/mover-etapa";
import { Pagina } from "@/components/painel/pagina";
import { Aviso, Vazio } from "@/components/ui/aviso";
import { BotaoLink } from "@/components/ui/botao";
import { ComIcone, Icone, type NomeDoIcone } from "@/components/ui/icone";
import { ETAPAS, TIPOS_DE_VEICULO, type Etapa } from "@/domain/negociacao";
import { lerCotacoesDaNegociacao, lerEventos, lerNegociacao, type Evento } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { celularBr, dataBr, dataHoraBr, ESTADOS, hojeEmSaoPaulo, linkDoWhatsapp, numeroDaCotacao, reais } from "@/lib/formato";
import { mover } from "../acoes";
import { CartaoDaCotacao } from "./cartao-da-cotacao";

export const metadata: Metadata = { title: "Negociação" };

export default async function DetalheDaNegociacao({ params, searchParams }: PageProps<"/painel/negociacoes/[id]">) {
  const perfil = await exigirSessao();
  const { id } = await params;
  const negociacao = await lerNegociacao(id);
  if (!negociacao) notFound();
  const [cotacoes, eventos, { gerada }] = await Promise.all([lerCotacoesDaNegociacao(id), lerEventos(id), searchParams]);

  const nova = cotacoes.find((c) => String(c.numero) === gerada);
  const [ultima, ...anteriores] = cotacoes;
  const dadosDoVeiculo = [
    [negociacao.tipo, TIPOS_DE_VEICULO[negociacao.tipo], `${negociacao.marca} ${negociacao.modelo}`],
    ["calendario", "Ano", negociacao.ano_modelo ?? "Não informado"],
    ["valor", "Valor FIPE", reais(negociacao.valor_fipe_centavos)],
    ["placa", "Placa", negociacao.placa ?? "Não informada"],
    ["regionais", "Circula em", ESTADOS[negociacao.uf]],
  ] as const;

  return (
    <Pagina
      titulo={negociacao.cliente_nome}
      icone="cliente"
      descricao={
        <span className="flex flex-wrap gap-x-5 gap-y-1">
          <a
            href={linkDoWhatsapp(negociacao.cliente_celular)}
            target="_blank"
            rel="noreferrer"
            className="dinheiro font-semibold whitespace-nowrap text-indigo-forte underline underline-offset-4"
          >
            <ComIcone nome="telefone">{celularBr(negociacao.cliente_celular)}</ComIcone>
          </a>
          {negociacao.cliente_email && <ComIcone nome="email" className="break-all">{negociacao.cliente_email}</ComIcone>}
          {perfil.papel === "admin" && negociacao.vendedor && <ComIcone nome="usuarios">Vendedor: {negociacao.vendedor.nome}</ComIcone>}
        </span>
      }
      acoes={<MoverEtapa negociacao={negociacao.id} cliente={negociacao.cliente_nome} etapa={negociacao.etapa} mover={mover} />}
    >
      {negociacao.etapa === "perdida" && <Aviso tom="perigo" titulo="Venda perdida" className="mb-8">{negociacao.motivo_perda}</Aviso>}
      {nova && (
        <Aviso tom="sucesso" titulo={`Cotação ${numeroDaCotacao(nova.numero)} gerada`} className="mb-8">
          {nova.status !== "ok"
            ? "O contato ficou registrado, com o motivo de não haver plano."
            : nova.valida_ate && nova.valida_ate < hojeEmSaoPaulo()
              ? `Pela data escolhida, ela venceu em ${dataBr(nova.valida_ate)}. Para mandar ao cliente, cote com a data de hoje.`
              : "Agora é só mandar a proposta para o cliente."}
        </Aviso>
      )}

      <div className="grid items-start gap-12 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-12">
          <section data-tutorial="cotacao" aria-labelledby="titulo-cotacao">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="titulo-cotacao" className="text-2xl font-bold">Cotação atual</h2>
              {ultima && <BotaoLink estilo="secundario" icone="mais" href={`/painel/negociacoes/${id}/cotar`}>Nova cotação</BotaoLink>}
            </div>
            {ultima ? (
              <CartaoDaCotacao cotacao={ultima} negociacao={negociacao} atual />
            ) : (
              <Vazio titulo="Ainda sem cotação">
                <p>O contato já está salvo. Falta mostrar os preços para o cliente.</p>
                <BotaoLink estilo="destaque" icone="valor" href={`/painel/negociacoes/${id}/cotar`}>Ver os preços</BotaoLink>
              </Vazio>
            )}
          </section>

          {anteriores.length > 0 && (
            <section aria-labelledby="titulo-anteriores">
              <h2 id="titulo-anteriores" className="mb-4 text-2xl font-bold">Cotações anteriores</h2>
              <div className="space-y-4">
                {anteriores.map((c) => <CartaoDaCotacao key={c.id} cotacao={c} negociacao={negociacao} />)}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <section aria-labelledby="titulo-veiculo" className="rounded-cartao border border-linha bg-papel p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="titulo-veiculo" className="text-xl font-bold">Veículo</h2>
              <BotaoLink estilo="discreto" icone="editar" href={`/painel/negociacoes/${id}/editar`}>Editar dados</BotaoLink>
            </div>
            <dl className="divide-y divide-linha border-t border-linha">
              {dadosDoVeiculo.map(([icone, nome, valor]) => (
                <div key={nome} className="flex justify-between gap-6 py-2.5">
                  <dt className="shrink-0 text-grafite"><ComIcone nome={icone}>{nome}</ComIcone></dt>
                  <dd className="dinheiro text-right font-medium">{valor}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section data-tutorial="historico" aria-labelledby="titulo-historico" className="rounded-cartao border border-linha bg-papel p-5">
            <h2 id="titulo-historico" className="mb-3 text-xl font-bold">Histórico</h2>
            <ol className="ml-3.5 space-y-5 border-l-2 border-linha pl-5">
              {eventos.map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute -top-0.5 -left-[35px] grid size-7 place-items-center rounded-full border border-linha bg-papel text-indigo-forte">
                    <Icone nome={ICONE_DO_EVENTO[e.tipo]} className="size-4" />
                  </span>
                  {contar(e)}
                  <time dateTime={e.criado_em} className="block text-sm text-grafite">{dataHoraBr(e.criado_em)}</time>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </Pagina>
  );
}

const ICONE_DO_EVENTO: Record<Evento["tipo"], NomeDoIcone> = {
  criada: "cliente",
  editada: "editar",
  cotacao: "cotacoes",
  envio: "enviadas",
  visualizacao: "ver",
  etapa: "funil",
};

function contar(e: Evento): string {
  const numero = e.cotacao ? ` ${numeroDaCotacao(e.cotacao.numero)}` : "";
  switch (e.tipo) {
    case "criada":
      return "Contato cadastrado";
    case "editada":
      return "Dados alterados";
    case "cotacao":
      return `Cotação${numero} gerada`;
    case "envio":
      return e.detalhe === "whatsapp" ? `Proposta${numero} enviada pelo WhatsApp` : `Link da proposta${numero} copiado`;
    case "visualizacao":
      return `Proposta${numero} aberta pelo link`;
    case "etapa": {
      const [etapa = "", ...motivo] = (e.detalhe ?? "").split(": ");
      return `Movida para ${ETAPAS[etapa as Etapa] ?? etapa}${motivo.length ? `. Motivo: ${motivo.join(": ")}` : ""}`;
    }
  }
}
