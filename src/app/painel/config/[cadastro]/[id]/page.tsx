import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Pagina } from "@/components/painel/pagina";
import { Vazio } from "@/components/ui/aviso";
import { tabelaEmVigor } from "@/domain/motor/cotar";
import type { Configuracao } from "@/domain/tipos";
import type { Cadastro } from "@/infrastructure/supabase/cadastros";
import { lerConfiguracao } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { hojeEmSaoPaulo } from "@/lib/formato";
import { FormularioDaTabela } from "../../formulario-da-tabela";
import { FormularioDoPlano } from "../../formulario-do-plano";
import { FormularioDaBase, FormularioDaRegional, FormularioDoAdicional, FormularioDoServico } from "../../formularios";

const NOVO: Record<Cadastro, string> = {
  tabelas: "Nova tabela de preços",
  planos: "Novo plano",
  adicionais: "Novo adicional",
  servicos: "Novo serviço",
  regionais: "Nova regional",
  bases: "Nova base de vendas",
};

const ehCadastro = (c: string): c is Cadastro => Object.hasOwn(NOVO, c);
const ehNovo = (id: string) => id === "novo" || id === "nova";

export async function generateMetadata({ params }: PageProps<"/painel/config/[cadastro]/[id]">): Promise<Metadata> {
  const { cadastro, id } = await params;
  return { title: ehNovo(id) && ehCadastro(cadastro) ? NOVO[cadastro] : "Editar" };
}

export default async function FormularioDoCadastro({ params, searchParams }: PageProps<"/painel/config/[cadastro]/[id]">) {
  await exigirSessao("admin");
  const [{ cadastro, id }, { de }, config] = await Promise.all([params, searchParams, lerConfiguracao()]);
  if (!ehCadastro(cadastro)) notFound();
  const item = config[cadastro].find((x) => x.id === id);
  if (!item && !ehNovo(id)) notFound();
  return <Pagina icone={cadastro} titulo={item?.nome ?? NOVO[cadastro]}>{montar(cadastro, config, id, typeof de === "string" ? de : undefined)}</Pagina>;
}

function montar(cadastro: Cadastro, config: Configuracao, id: string, copiarDe?: string): ReactNode {
  const { regionais, bases, servicos, adicionais, planos, tabelas, categorias } = config;
  const achar = <T extends { id: string }>(lista: T[]) => lista.find((x) => x.id === id);

  switch (cadastro) {
    case "regionais":
      return <FormularioDaRegional regional={achar(regionais)} regionais={regionais} />;
    case "bases":
      return <FormularioDaBase base={achar(bases)} regionais={regionais} />;
    case "servicos": {
      const usam = planos.filter((p) => Object.values(p.composicao).some((c) => c.servicos.some((s) => s.servico === id)));
      return <FormularioDoServico servico={achar(servicos)} planos={usam.map((p) => p.nome)} />;
    }
    case "adicionais": {
      const oferecidoEm = planos.flatMap((p) =>
        Object.values(p.composicao).flatMap((c) =>
          c.adicionais.filter((a) => a.adicional === id).map((a) => ({ plano: p.nome, preco: a.preco_centavos })),
        ),
      );
      return <FormularioDoAdicional adicional={achar(adicionais)} outros={adicionais.filter((a) => a.id !== id)} oferecidoEm={oferecidoEm} />;
    }
    case "planos":
      return (
        <FormularioDoPlano
          plano={achar(planos)}
          proximaOrdem={Math.max(0, ...planos.map((p) => p.ordem)) + 10}
          regionais={regionais}
          servicos={servicos}
          adicionais={adicionais}
        />
      );
    case "tabelas": {
      const atual = achar(tabelas);
      const hoje = hojeEmSaoPaulo();
      const tabela = atual ?? tabelas.find((t) => t.id === copiarDe) ?? tabelas.find((t) => tabelaEmVigor(tabelas, t.regional, hoje) === t) ?? tabelas[0];
      if (!tabela)
        return (
          <Vazio titulo="Não há tabela para copiar">
            <p>Toda tabela nova nasce de outra. Carregue as tabelas do sistema com o comando de carga que está no README.</p>
          </Vazio>
        );
      return (
        <FormularioDaTabela
          key={tabela.id}
          tabela={tabela}
          nova={!atual}
          regionais={regionais}
          categorias={categorias}
          planos={planos.map(({ id: plano, nome, tipo_veiculo }) => ({ id: plano, nome, tipo_veiculo }))}
          outras={tabelas.map((t) => ({ ...t, faixas: [] }))}
        />
      );
    }
  }
}
