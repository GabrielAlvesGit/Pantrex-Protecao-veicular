import type { Metadata } from "next";
import Link from "next/link";
import { listarPendencias, MOTIVOS } from "@/application/pendencias";
import { Pagina } from "@/components/painel/pagina";
import { Aviso, Vazio } from "@/components/ui/aviso";
import { BotaoLink } from "@/components/ui/botao";
import { ETAPAS_ABERTAS } from "@/domain/negociacao";
import { lerNumerosDoInicio, listarNegociacoes } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { dataBr, hojeEmSaoPaulo, inicioDoMes, reais } from "@/lib/formato";

export const metadata: Metadata = { title: "Início" };

const MOSTRADAS = 12;

function cumprimentar(): string {
  const hora = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hourCycle: "h23", timeZone: "America/Sao_Paulo" }).format(new Date()));
  return hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
}

export default async function Inicio({ searchParams }: PageProps<"/painel">) {
  const perfil = await exigirSessao();
  const hoje = hojeEmSaoPaulo();
  const [numeros, abertas, { aviso }] = await Promise.all([
    lerNumerosDoInicio(inicioDoMes(hoje)),
    listarNegociacoes(ETAPAS_ABERTAS, 500),
    searchParams,
  ]);
  const pendencias = listarPendencias(abertas, hoje);
  const mes = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "America/Sao_Paulo" }).format(new Date());

  const resumo = [
    { nome: "Negociações abertas", valor: numeros.abertas, href: "/painel/funil" },
    { nome: `Propostas enviadas em ${mes}`, valor: numeros.enviadas, href: "/painel/cotacoes?enviadas=mes" },
    { nome: `Vendas em ${mes}`, valor: numeros.vendas, href: "/painel/funil" },
  ];

  return (
    <Pagina
      titulo={`${cumprimentar()}, ${perfil.nome.split(" ")[0]}`}
      descricao={perfil.papel === "admin" ? "O resumo de toda a equipe." : "O resumo das suas negociações."}
      acoes={<BotaoLink estilo="destaque" href="/painel/negociacoes/nova" className="lg:hidden">Nova negociação</BotaoLink>}
    >
      {aviso === "so-administrador" && (
        <Aviso tom="atencao" className="mb-8">Essa área é só do administrador. Se precisar mudar algo lá, fale com ele.</Aviso>
      )}

      <ul className="grid divide-linha rounded-cartao bg-noite text-white max-sm:divide-y max-sm:divide-white/15 sm:grid-cols-3">
        {resumo.map(({ nome, valor, href }) => (
          <li key={nome}>
            <Link href={href} className="group flex h-full items-center justify-between gap-4 px-6 py-5 sm:flex-col-reverse sm:items-start sm:justify-end sm:gap-1 sm:py-7">
              <span className="text-ceu underline-offset-4 group-hover:underline">{nome}</span>
              <strong className="dinheiro text-4xl font-bold sm:text-5xl">{valor}</strong>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="titulo-hoje" className="mt-12">
        <h2 id="titulo-hoje" className="text-2xl font-bold">Para fazer hoje</h2>
        {pendencias.length === 0 ? (
          <div className="mt-5">
            <Vazio titulo={numeros.abertas ? "Tudo em dia" : "Comece pelo primeiro cliente"}>
              <p>
                {numeros.abertas
                  ? "Nenhuma proposta vencendo e nenhum contato esperando cotação."
                  : "Cadastre o contato e o veículo. Em um minuto você tem os preços na tela."}
              </p>
            </Vazio>
          </div>
        ) : (
          <>
            <ul className="mt-4 divide-y divide-linha border-y border-linha">
              {pendencias.slice(0, MOSTRADAS).map(({ negociacao: n, motivo }) => {
                const ultima = n.cotacoes[0];
                const cotar = motivo === "sem_cotacao" || motivo === "vencida";
                return (
                  <li key={n.id} className="grid items-center gap-x-6 gap-y-3 py-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto]">
                    <div className="min-w-0">
                      <Link href={`/painel/negociacoes/${n.id}`} className="font-semibold hover:text-indigo-forte">{n.cliente_nome}</Link>
                      <p className="truncate text-sm text-grafite">{n.marca} {n.modelo}</p>
                    </div>
                    <div>
                      <p className={motivo === "vence_hoje" || motivo === "vencida" ? "font-medium text-perigo" : ""}>
                        {MOTIVOS[motivo]}
                        {motivo === "vencendo" && ultima?.valida_ate && `: ${dataBr(ultima.valida_ate)}`}
                      </p>
                      <p className="dinheiro text-sm text-grafite">
                        {ultima?.mensalidade_centavos ? `${reais(ultima.mensalidade_centavos)} por mês` : `Contato de ${dataBr(hojeEmSaoPaulo(new Date(n.criado_em)))}`}
                      </p>
                    </div>
                    <BotaoLink estilo="secundario" href={`/painel/negociacoes/${n.id}${cotar ? "/cotar" : ""}`} className="max-md:justify-self-start md:w-40">
                      {cotar ? "Cotar agora" : motivo === "sem_envio" ? "Enviar proposta" : "Chamar o cliente"}
                    </BotaoLink>
                  </li>
                );
              })}
            </ul>
            {pendencias.length > MOSTRADAS && (
              <p className="mt-4 text-grafite">
                E mais {pendencias.length - MOSTRADAS}.{" "}
                <Link href="/painel/funil" className="font-semibold text-indigo-forte underline underline-offset-4">Ver todas no funil</Link>
              </p>
            )}
          </>
        )}
      </section>
    </Pagina>
  );
}
