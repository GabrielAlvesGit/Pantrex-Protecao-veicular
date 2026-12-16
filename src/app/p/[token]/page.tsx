import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { ComIcone, Icone, type NomeDoIcone } from "@/components/ui/icone";
import type { PlanoCotado } from "@/domain/tipos";
import { lerCotacaoPeloToken } from "@/infrastructure/supabase/repositorios";
import { celularBr, dataBr, ESTADOS, hojeEmSaoPaulo, linkDoWhatsapp, numeroDaCotacao, reais } from "@/lib/formato";
import { ContaDoPlano, Servicos } from "./plano";
import { BotaoDeImprimir, MarcarVisualizacao } from "./interacoes";

const lerProposta = cache(lerCotacaoPeloToken);

export async function generateMetadata({ params }: PageProps<"/p/[token]">): Promise<Metadata> {
  const proposta = await lerProposta((await params).token);
  if (!proposta) return { title: "Proposta não encontrada", robots: { index: false } };
  const titulo = `Proposta ${numeroDaCotacao(proposta.numero)}`;
  // Aparece na prévia do WhatsApp: sem o nome do cliente
  const description = `Proteção para ${proposta.retrato.veiculo.marca} ${proposta.retrato.veiculo.modelo}. Vale até ${dataBr(proposta.valida_ate ?? "")}.`;
  return { title: titulo, description, openGraph: { title: `${titulo} | Pantrex`, description, locale: "pt_BR" }, robots: { index: false, follow: false } };
}

/** RF12: aberta, sem login. Lê só o retrato gravado e não mostra telefone, e-mail nem placa do cliente. */
export default async function Proposta({ params }: PageProps<"/p/[token]">) {
  await connection();
  const { token } = await params;
  const proposta = await lerProposta(token);
  if (!proposta || proposta.retrato.resultado.status !== "ok") notFound();

  const { resultado, veiculo, vendedor, cliente, entrada } = proposta.retrato;
  const numero = numeroDaCotacao(proposta.numero);
  const validade = dataBr(resultado.valida_ate);
  const vencida = resultado.valida_ate < hojeEmSaoPaulo();
  const escolhido = resultado.planos.find((p) => p.selecionado);
  const outros = resultado.planos.filter((p) => p !== escolhido);
  const primeiroNome = vendedor.nome.split(" ")[0];
  const conversa = linkDoWhatsapp(
    vendedor.whatsapp,
    vencida
      ? `Olá, ${primeiroNome}! A minha proposta ${numero} da Pantrex venceu. Pode fazer uma nova?`
      : `Olá, ${primeiroNome}! Vi a proposta ${numero} da Pantrex${escolhido ? ` e quero seguir com o plano ${escolhido.nome}` : " e quero conversar sobre os planos"}.`,
  );

  return (
    <div className="bg-areia pb-24 md:py-12 print:bg-transparent print:p-0">
      <MarcarVisualizacao token={token} />
      <main className="mx-auto max-w-4xl overflow-clip bg-papel md:rounded-cartao md:border md:border-linha print:max-w-none print:rounded-none print:border-0">
        <header className="amanhecer-faixa px-6 pt-8 pb-12 text-white md:px-12 md:pt-10 md:pb-14">
          <div className="flex items-start justify-between gap-6">
            <Image src="/marca/logo-claro.svg" alt="Pantrex Proteção Veicular" width={154} height={36} priority unoptimized />
            <p className="dinheiro text-right font-semibold">Nº {numero}</p>
          </div>
          <h1 className="mt-12 max-w-[11ch] text-4xl leading-[1.1] font-bold md:mt-16 md:text-5xl">Proposta de proteção veicular</h1>
        </header>

        <div className="space-y-12 px-6 py-10 md:px-12 md:py-12 print:space-y-8 print:py-8">
          {vencida && (
            <div role="status" className="rounded-cartao bg-perigo-claro px-5 py-4 text-perigo">
              <p className="font-semibold">Esta proposta venceu em {validade}</p>
              <p>Os valores podem ter mudado. Peça uma nova ao seu vendedor.</p>
            </div>
          )}

          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-[1.4fr_1fr] print:grid-cols-[1.4fr_1fr]">
            <Dado icone="cliente" nome="Preparada para"><span className="font-titulo text-2xl font-bold">{cliente.nome}</span></Dado>
            <div className="grid grid-cols-2 gap-x-6">
              <Dado icone="calendario" nome="Emitida em">{dataBr(entrada.data)}</Dado>
              <Dado icone="relogio" nome="Vale até"><strong>{validade}</strong></Dado>
            </div>
            <Dado icone={veiculo.tipo ?? "carro"} nome="Veículo">
              {veiculo.marca} {veiculo.modelo}
              {veiculo.ano_modelo && <span className="dinheiro">, {veiculo.ano_modelo}</span>}
            </Dado>
            <div className="grid grid-cols-2 gap-x-6">
              <Dado icone="valor" nome="Valor FIPE">{reais(veiculo.valor_fipe_centavos)}</Dado>
              <Dado icone="regionais" nome="Circula em">{ESTADOS[veiculo.uf] ?? veiculo.uf}</Dado>
            </div>
          </dl>

          {escolhido ? (
            <section aria-labelledby="titulo-plano">
              <p className="text-grafite">O seu plano</p>
              <h2 id="titulo-plano" className="text-4xl font-bold">{escolhido.nome}</h2>
              <p className="mt-1 text-grafite">{escolhido.descricao}</p>
              <div className="mt-6 grid items-start gap-x-12 gap-y-8 md:grid-cols-2 print:grid-cols-2">
                <ContaDoPlano plano={escolhido} />
                <Pagamentos plano={escolhido} participacao={resultado.participacao} rastreador={resultado.cobra_rastreador} />
              </div>
              <h3 className="mt-10 text-xl font-bold">O que está incluído</h3>
              <Servicos itens={escolhido.servicos} />
            </section>
          ) : (
            <section aria-labelledby="titulo-planos">
              <h2 id="titulo-planos" className="text-3xl font-bold">Os planos para o seu veículo</h2>
              <p className="mt-2 max-w-xl text-grafite">Compare e conte ao {primeiroNome} qual combina mais com você.</p>
            </section>
          )}

          {outros.length > 0 && (
            <section className="print:break-inside-avoid" aria-label={escolhido ? "Outras opções" : "Planos disponíveis"}>
              {escolhido && (
                <>
                  <h2 className="text-2xl font-bold">{outros.length > 1 ? "Outras opções" : "Outra opção"}</h2>
                  <p className="mt-1 text-grafite">Também vale para o seu veículo.</p>
                </>
              )}
              <ul className={`grid items-start gap-5 ${escolhido ? "mt-5" : ""} ${outros.length > 1 ? "md:grid-cols-2 print:grid-cols-2" : ""}`}>
                {outros.map((p) => (
                  <li key={p.plano} className="rounded-cartao border border-linha p-6 print:break-inside-avoid">
                    <h3 className="text-2xl font-bold">{p.nome}</h3>
                    <p className="text-grafite">{p.descricao}</p>
                    <div className={`mt-5 grid items-start gap-x-12 gap-y-6 ${outros.length > 1 ? "" : "md:grid-cols-2 print:grid-cols-2"}`}>
                      <ContaDoPlano plano={p} />
                      <Pagamentos plano={p} participacao={resultado.participacao} rastreador={resultado.cobra_rastreador} />
                    </div>
                    <details className="mt-5 border-t border-linha pt-3 print:hidden" open={!escolhido}>
                      <summary className="min-h-11 cursor-pointer py-2 font-semibold text-indigo-forte">O que está incluído</summary>
                      <Servicos itens={p.servicos} umaColuna={outros.length > 1} />
                    </details>
                    <p className="mt-4 hidden text-sm print:block">Inclui: {p.servicos.join("; ")}.</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <footer className="border-t-2 border-noite pt-6 print:break-inside-avoid">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
              <div>
                <p className="text-grafite">Proposta feita por</p>
                <p className="font-titulo text-2xl font-bold">{vendedor.nome}</p>
                <p className="dinheiro"><ComIcone nome="telefone">WhatsApp {celularBr(vendedor.whatsapp)}</ComIcone></p>
              </div>
              <div className="flex flex-wrap gap-3 print:hidden">
                <a href={conversa} className="hidden min-h-11 items-center gap-2 rounded-full bg-sol px-6 font-semibold text-noite hover:bg-sol-claro md:inline-flex">
                  <Icone nome="conversa" /> {vencida ? "Pedir uma proposta nova" : `Falar com ${primeiroNome}`}
                </a>
                <BotaoDeImprimir />
              </div>
            </div>
            <p className="mt-6 max-w-2xl text-sm text-grafite">
              Valores calculados em {dataBr(entrada.data)} para os dados deste veículo. Se o modelo, o valor FIPE ou o estado mudarem, peça uma proposta
              nova.
            </p>
          </footer>
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t border-linha bg-papel p-3 md:hidden print:hidden">
        <a href={conversa} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-sol font-semibold text-noite">
          <Icone nome="conversa" /> {vencida ? "Pedir uma proposta nova" : `Falar com ${primeiroNome} no WhatsApp`}
        </a>
      </div>
    </div>
  );
}

const Dado = ({ icone, nome, children }: { icone: NomeDoIcone; nome: string; children: React.ReactNode }) => (
  <div>
    <dt className="text-sm text-grafite"><ComIcone nome={icone}>{nome}</ComIcone></dt>
    <dd className="dinheiro mt-0.5">{children}</dd>
  </div>
);

function Pagamentos({ plano, participacao, rastreador }: {
  plano: PlanoCotado;
  participacao: { bps: number | null; valor_centavos: number };
  rastreador: boolean;
}) {
  return (
    <dl className="space-y-4">
      <div>
        <dt className="flex justify-between gap-4 font-semibold">
          Adesão <span className="dinheiro">{reais(plano.adesao_final_centavos)}</span>
        </dt>
        <dd className="text-sm text-grafite">Paga uma vez só, na contratação.</dd>
      </div>
      <div>
        <dt className="flex justify-between gap-4 font-semibold">
          Participação <span className="dinheiro">{reais(participacao.valor_centavos)}</span>
        </dt>
        <dd className="text-sm text-grafite">
          {participacao.bps !== null && `${(participacao.bps / 100).toLocaleString("pt-BR")}% do valor FIPE. `}
          Só paga se precisar acionar a proteção.
        </dd>
      </div>
      {rastreador && (
        <div>
          <dt className="font-semibold">Rastreador</dt>
          <dd className="text-sm text-grafite">Este veículo precisa de rastreador instalado.</dd>
        </div>
      )}
    </dl>
  );
}
