import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pagina } from "@/components/painel/pagina";
import { Aviso } from "@/components/ui/aviso";
import { ComIcone, Icone } from "@/components/ui/icone";
import { montarEntrada, resumoDosPrecos } from "@/application/cotacao";
import { cotar } from "@/domain/motor/cotar";
import { TIPOS_DE_VEICULO, type Ajustes } from "@/domain/negociacao";
import { fontesDePreco, lerCotacoesDaNegociacao, lerNegociacao } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { ESTADOS, hojeEmSaoPaulo, reais } from "@/lib/formato";
import { Cotador } from "./cotador";

export const metadata: Metadata = { title: "Cotar" };

export default async function Cotar({ params }: PageProps<"/painel/negociacoes/[id]/cotar">) {
  const perfil = await exigirSessao();
  const negociacao = await lerNegociacao((await params).id);
  if (!negociacao) notFound();

  const [config, veiculos, [ultima]] = await Promise.all([
    fontesDePreco.lerConfiguracao(),
    fontesDePreco.lerVeiculosDaMarca(negociacao.marca),
    lerCotacoesDaNegociacao(negociacao.id),
  ]);
  const calcular = (a: Ajustes) => cotar(montarEntrada(negociacao, a), config, veiculos);

  let ajustes: Ajustes = { data: hojeEmSaoPaulo(), base: perfil.base_id, plano: null, adicionais: {}, adesoes: {}, cupom_pct: null };
  let resultado = calcular(ajustes);
  // Quem refaz uma cotação continua de onde a última parou, se ainda der
  if (ultima?.status === "ok") {
    const { plano, adicionais, adesoes, cupom_pct } = ultima.retrato.entrada;
    const deAntes = { ...ajustes, plano: plano ?? null, adicionais: adicionais ?? {}, adesoes: adesoes ?? {}, cupom_pct: cupom_pct ?? null };
    const refeita = calcular(deAntes);
    if (refeita.status === "ok") [ajustes, resultado] = [deAntes, refeita];
  }

  return (
    <Pagina
      titulo={negociacao.cliente_nome}
      icone="cliente"
      descricao={
        <span className="flex flex-wrap gap-x-5 gap-y-1">
          <ComIcone nome={negociacao.tipo}>
            <span className="sr-only">{TIPOS_DE_VEICULO[negociacao.tipo]} </span>
            {negociacao.marca} {negociacao.modelo}
            {negociacao.ano_modelo && `, ${negociacao.ano_modelo}`}
          </ComIcone>
          <ComIcone nome="regionais">Roda em {ESTADOS[negociacao.uf]}</ComIcone>
          <ComIcone nome="valor">
            FIPE <strong className="dinheiro font-semibold text-noite">{reais(negociacao.valor_fipe_centavos)}</strong>
          </ComIcone>
          <Link
            href={`/painel/negociacoes/${negociacao.id}/editar`}
            className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap text-indigo-forte underline-offset-4 hover:underline"
          >
            <Icone nome="editar" className="size-4" /> Corrigir os dados
          </Link>
        </span>
      }
    >
      {negociacao.ano_modelo === null && negociacao.tipo !== "caminhao" && (
        <Aviso tom="atencao" className="mb-6">
          Falta o ano do modelo. Algumas marcas só têm cobertura a partir de certo ano: confirme com o cliente antes de enviar a proposta.
        </Aviso>
      )}
      <Cotador
        negociacaoId={negociacao.id}
        ajustesIniciais={ajustes}
        calculoInicial={{ resultado, resumo: resumoDosPrecos(resultado) }}
        bases={config.bases.map(({ id, nome }) => ({ id, nome }))}
        podeTrocarBase={perfil.papel === "admin"}
        categorias={Object.fromEntries(config.categorias.map((c) => [c.id, c.nome]))}
        conflitos={Object.fromEntries(config.adicionais.map((a) => [a.id, a.conflita_com]))}
      />
    </Pagina>
  );
}
