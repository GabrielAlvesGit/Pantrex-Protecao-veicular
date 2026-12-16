import type { Metadata } from "next";
import { Pagina } from "@/components/painel/pagina";
import { Vazio } from "@/components/ui/aviso";
import { BotaoLink } from "@/components/ui/botao";
import { somarDias } from "@/domain/motor/basico";
import { ETAPAS_ABERTAS } from "@/domain/negociacao";
import { listarNegociacoes } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { hojeEmSaoPaulo } from "@/lib/formato";
import { mover } from "../negociacoes/acoes";
import { Quadro, type Situacao } from "./quadro";

export const metadata: Metadata = { title: "Funil" };

const ENCERRADAS = 50;

const AVISAR_ANTES = 2;

function situacaoDe(cotacao: { status: string; valida_ate: string | null } | undefined, hoje: string): Situacao {
  if (!cotacao) return "sem_cotacao";
  if (cotacao.status === "fora_da_tabela" || !cotacao.valida_ate) return "fora";
  if (cotacao.valida_ate < hoje) return "vencida";
  return cotacao.valida_ate <= somarDias(hoje, AVISAR_ANTES) ? "vencendo" : "valendo";
}

export default async function Funil() {
  const perfil = await exigirSessao();
  const [abertas, vendas, perdidas] = await Promise.all([
    listarNegociacoes(ETAPAS_ABERTAS, 500),
    listarNegociacoes(["venda"], ENCERRADAS),
    listarNegociacoes(["perdida"], ENCERRADAS),
  ]);
  const negociacoes = [...abertas, ...vendas, ...perdidas];
  const hoje = hojeEmSaoPaulo();

  return (
    <Pagina
      cheia
      titulo="Funil"
      icone="funil"
      descricao={
        vendas.length === ENCERRADAS || perdidas.length === ENCERRADAS
          ? `Vendas e perdidas mostram as ${ENCERRADAS} mais recentes.`
          : "Arraste o cartão para a etapa certa ou use o botão Mover."
      }
    >
      {negociacoes.length === 0 ? (
        <Vazio titulo="O funil está vazio">
          <p>Cada cliente que você cadastrar aparece aqui, na etapa em que a conversa está.</p>
          <BotaoLink href="/painel/negociacoes/nova">Cadastrar o primeiro cliente</BotaoLink>
        </Vazio>
      ) : (
        <Quadro
          mover={mover}
          cartoes={negociacoes.map((n) => {
            const ultima = n.cotacoes[0];
            return {
              id: n.id,
              etapa: n.etapa,
              tipo: n.tipo,
              cliente: n.cliente_nome,
              placa: n.placa ?? "",
              veiculo: `${n.marca} ${n.modelo}`,
              vendedor: perfil.papel === "admin" ? (n.vendedor?.nome ?? null) : null,
              mensalidade: ultima?.mensalidade_centavos ?? null,
              validaAte: ultima?.valida_ate ?? null,
              situacao: situacaoDe(ultima, hoje),
            };
          })}
        />
      )}
    </Pagina>
  );
}
