import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Pagina } from "@/components/painel/pagina";
import { SeloDaCotacao } from "@/components/painel/selo-da-cotacao";
import { Vazio } from "@/components/ui/aviso";
import { Botao, BotaoLink } from "@/components/ui/botao";
import { CampoDeBusca } from "@/components/ui/campo";
import { ComIcone, Icone } from "@/components/ui/icone";
import { linkDaProposta } from "@/infrastructure/site";
import { buscarCotacoes, COTACOES_POR_PAGINA } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { dataBr, hojeEmSaoPaulo, inicioDoMes, numeroDaCotacao, reais } from "@/lib/formato";

export const metadata: Metadata = { title: "Cotações" };

const um = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function Cotacoes({ searchParams }: PageProps<"/painel/cotacoes">) {
  const perfil = await exigirSessao();
  const parametros = await searchParams;
  const busca = um(parametros.q).slice(0, 80);
  const enviadas = parametros.enviadas === "mes";
  const pagina = Math.max(1, Math.trunc(Number(um(parametros.pagina))) || 1);
  const hoje = hojeEmSaoPaulo();
  const { itens, total } = await buscarCotacoes({ busca, pagina, enviadasDesde: enviadas ? inicioDoMes(hoje) : null });
  const paginas = Math.ceil(total / COTACOES_POR_PAGINA);

  const ir = (p: number) => {
    const q = new URLSearchParams();
    if (busca) q.set("q", busca);
    if (enviadas) q.set("enviadas", "mes");
    if (p > 1) q.set("pagina", String(p));
    return `/painel/cotacoes${q.size ? `?${q}` : ""}`;
  };

  return (
    <Pagina icone="cotacoes" titulo="Cotações" descricao={enviadas ? "As propostas enviadas neste mês." : "Tudo o que já foi cotado, com a proposta de cada uma."}>
      <Form action="/painel/cotacoes" className="mb-8 flex flex-wrap items-center gap-3">
        <CampoDeBusca key={busca} rotulo="Número, cliente ou placa" name="q" defaultValue={busca} className="w-full sm:w-96" />
        <Botao type="submit" icone="busca">Buscar</Botao>
        {(busca || enviadas) && <BotaoLink estilo="discreto" href="/painel/cotacoes">Ver todas</BotaoLink>}
      </Form>

      {itens.length === 0 ? (
        <Vazio titulo={busca ? `Nada encontrado para “${busca}”` : pagina > 1 ? "Essa página não existe" : "Nenhuma cotação ainda"}>
          <p>{busca ? "Confira o número ou tente só uma parte do nome." : "As cotações que você gerar ficam guardadas aqui."}</p>
          {!busca && <BotaoLink href={pagina > 1 ? "/painel/cotacoes" : "/painel/negociacoes/nova"}>{pagina > 1 ? "Voltar para a primeira" : "Nova negociação"}</BotaoLink>}
        </Vazio>
      ) : (
        <>
          <ul data-tutorial="cotacoes" className="divide-y divide-linha overflow-clip rounded-cartao border border-linha bg-papel">
            {itens.map((c) => (
              <li key={c.id} className="grid items-center gap-x-6 gap-y-2 px-5 py-4 hover:bg-nevoa md:grid-cols-[5rem_minmax(0,1.5fr)_minmax(0,1fr)_auto_8.5rem]">
                <p className="dinheiro font-semibold">{numeroDaCotacao(c.numero)}</p>
                <div className="min-w-0">
                  <Link href={`/painel/negociacoes/${c.negociacao.id}`} className="font-semibold hover:text-indigo-forte">
                    {c.negociacao.cliente_nome}
                  </Link>
                  <p className="flex items-center gap-1.5 text-sm text-grafite">
                    <Icone nome={c.retrato.veiculo.tipo ?? "carro"} className="size-4 text-indigo" />
                    <span className="truncate">{c.retrato.veiculo.marca} {c.retrato.veiculo.modelo}</span>
                  </p>
                </div>
                <div className="text-sm text-grafite">
                  {c.mensalidade_centavos !== null ? (
                    <strong className="dinheiro block text-base text-noite">{reais(c.mensalidade_centavos)} por mês</strong>
                  ) : (
                    <span className="block text-noite">{c.status === "ok" ? "Sem plano escolhido" : "Sem planos"}</span>
                  )}
                  <span className="flex flex-wrap gap-x-4">
                    <ComIcone nome="calendario">{dataBr(c.data)}</ComIcone>
                    {perfil.papel === "admin" && c.negociacao.vendedor && <ComIcone nome="cliente">{c.negociacao.vendedor.nome}</ComIcone>}
                  </span>
                </div>
                <div><SeloDaCotacao status={c.status} validaAte={c.valida_ate} hoje={hoje} /></div>
                {c.status === "ok" ? (
                  <a
                    href={linkDaProposta(c.token)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Ver a proposta ${numeroDaCotacao(c.numero)}`}
                    className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-indigo-forte underline-offset-4 hover:underline md:justify-end"
                  >
                    <Icone nome="ver" /> Ver proposta
                  </a>
                ) : (
                  <span className="hidden md:block" />
                )}
              </li>
            ))}
          </ul>
          {paginas > 1 && (
            <nav aria-label="Páginas" className="mt-6 flex items-center justify-between gap-4">
              {pagina > 1 ? <BotaoLink estilo="secundario" href={ir(pagina - 1)}>Mais novas</BotaoLink> : <span />}
              <p className="dinheiro text-grafite">Página {pagina} de {paginas}</p>
              {pagina < paginas ? <BotaoLink estilo="secundario" href={ir(pagina + 1)}>Mais antigas</BotaoLink> : <span />}
            </nav>
          )}
        </>
      )}
    </Pagina>
  );
}
