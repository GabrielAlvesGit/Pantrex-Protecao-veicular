import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { NomeDoIcone } from "@/components/ui/icone";
import { tabelaEmVigor } from "@/domain/motor/cotar";
import { TIPOS_DE_VEICULO } from "@/domain/negociacao";
import type { Configuracao, TipoDeVeiculo } from "@/domain/tipos";
import type { Cadastro } from "@/infrastructure/supabase/cadastros";
import { lerConfiguracao } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { dataBr, hojeEmSaoPaulo, reais } from "@/lib/formato";
import { Lista, type ItemDaLista } from "../lista";

interface Tela {
  titulo: string;
  icone: NomeDoIcone;
  descricao: string;
  novo: { rotulo: string; endereco: string };
  itens: (config: Configuracao) => ItemDaLista[];
}

const nomes = (ids: string[], lista: { id: string; nome: string }[]) => ids.map((id) => lista.find((x) => x.id === id)?.nome ?? id).join(", ");
const contar = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

const TELAS: Record<Cadastro, Tela> = {
  tabelas: {
    titulo: "Tabelas de preços",
    icone: "tabelas",
    descricao: "Cada regional usa a tabela que vale no dia. Para mudar preços numa data, crie a próxima a partir da atual.",
    novo: { rotulo: "Nova tabela", endereco: "nova" },
    itens(config) {
      const hoje = hojeEmSaoPaulo();
      return config.regionais.flatMap((r) => {
        const emVigor = tabelaEmVigor(config.tabelas, r.id, hoje);
        return config.tabelas
          .filter((t) => t.regional === r.id)
          .map((t) => ({
            id: t.id,
            nome: t.nome,
            detalhe: `${r.nome}, ${contar(t.faixas.length, "faixa", "faixas")}`,
            lado: (
              <>
                <strong className={`block font-semibold ${t === emVigor ? "text-sucesso" : "text-grafite"}`}>
                  {t === emVigor ? "Em vigor" : t.vigente_de > hoje ? "Ainda vai valer" : "Não vale mais"}
                </strong>
                {t.vigente_ate ? `de ${dataBr(t.vigente_de)} a ${dataBr(t.vigente_ate)}` : `desde ${dataBr(t.vigente_de)}`}
              </>
            ),
          }));
      });
    },
  },

  planos: {
    titulo: "Planos",
    icone: "planos",
    descricao: "O que cada plano inclui em cada regional e os adicionais que oferece.",
    novo: { rotulo: "Novo plano", endereco: "novo" },
    itens(config) {
      const hoje = hojeEmSaoPaulo();
      return config.planos.map((p) => {
        const semPreco = p.regionais.filter((r) => !tabelaEmVigor(config.tabelas, r, hoje)?.faixas.some((f) => p.id in f.mensalidades));
        return {
          id: p.id,
          nome: p.nome,
          detalhe: p.descricao,
          lado: `${TIPOS_DE_VEICULO[p.tipo_veiculo as TipoDeVeiculo] ?? p.tipo_veiculo}, ${contar(p.regionais.length, "regional", "regionais")}`,
          alerta: semPreco.length ? `Sem mensalidade na tabela em vigor: ${nomes(semPreco, config.regionais)}. Não aparece na cotação.` : undefined,
        };
      });
    },
  },

  adicionais: {
    titulo: "Adicionais",
    icone: "adicionais",
    descricao: "O que o cliente pode somar ao plano.",
    novo: { rotulo: "Novo adicional", endereco: "novo" },
    itens: (config) =>
      config.adicionais.map((a) => ({
        id: a.id,
        nome: a.nome,
        detalhe: a.conflita_com.length > 0 && `Não vai junto com ${nomes(a.conflita_com, config.adicionais)}`,
        lado: `${reais(a.preco_centavos)} por mês`,
      })),
  },

  servicos: {
    titulo: "Serviços",
    icone: "servicos",
    descricao: "Os benefícios e assistências que entram nos planos.",
    novo: { rotulo: "Novo serviço", endereco: "novo" },
    itens: (config) =>
      config.servicos.map((s) => {
        const planos = config.planos.filter((p) => Object.values(p.composicao).some((c) => c.servicos.some((x) => x.servico === s.id)));
        return { id: s.id, nome: s.nome, detalhe: planos.length ? planos.map((p) => p.nome).join(", ") : "Fora de todos os planos", lado: s.tipo === "assistencia" ? "Assistência" : "Benefício" };
      }),
  },

  regionais: {
    titulo: "Regionais",
    icone: "regionais",
    descricao: "Os estados onde o veículo circula definem a regional, e a regional define o preço.",
    novo: { rotulo: "Nova regional", endereco: "nova" },
    itens(config) {
      const hoje = hojeEmSaoPaulo();
      return config.regionais.map((r) => ({
        id: r.id,
        nome: r.nome,
        detalhe: r.ufs.join(", ") || "Nenhum estado",
        lado: contar(config.bases.filter((b) => b.regionais.includes(r.id)).length, "base atende", "bases atendem"),
        alerta: tabelaEmVigor(config.tabelas, r.id, hoje) ? undefined : "Sem tabela de preços valendo hoje. Ninguém consegue cotar.",
      }));
    },
  },

  bases: {
    titulo: "Bases de vendas",
    icone: "bases",
    descricao: "Cada vendedor pertence a uma base e só cota nas regionais dela.",
    novo: { rotulo: "Nova base", endereco: "nova" },
    itens: (config) =>
      config.bases.map((b) => ({
        id: b.id,
        nome: b.nome,
        detalhe: nomes(b.regionais, config.regionais),
        lado: b.publico === "externo" ? "Equipe externa" : "Equipe interna",
        alerta: b.regionais.length ? undefined : "Sem regional. Ninguém dessa base consegue cotar.",
      })),
  },
};

const telaDe = (cadastro: string): Tela | undefined => (Object.hasOwn(TELAS, cadastro) ? TELAS[cadastro as Cadastro] : undefined);

export async function generateMetadata({ params }: PageProps<"/painel/config/[cadastro]">): Promise<Metadata> {
  return { title: telaDe((await params).cadastro)?.titulo };
}

export default async function ListaDoCadastro({ params, searchParams }: PageProps<"/painel/config/[cadastro]">) {
  await exigirSessao("admin");
  const [{ cadastro }, { salvo }] = await Promise.all([params, searchParams]);
  const tela = telaDe(cadastro);
  if (!tela) notFound();
  return <Lista {...tela} itens={tela.itens(await lerConfiguracao())} caminho={`/painel/config/${cadastro}`} salvo={salvo} />;
}
