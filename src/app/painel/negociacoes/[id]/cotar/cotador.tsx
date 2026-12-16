"use client";

import { useRef, useState, useTransition } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Botao, BotaoLink } from "@/components/ui/botao";
import { Entrada, Opcoes, Selecao } from "@/components/ui/campo";
import { avisar, fecharErros, tentar } from "@/components/ui/toast";
import { explicarForaDaTabela, MENSAGEM_DE_ERRO, type Ajustes } from "@/domain/negociacao";
import type { ResultadoDaCotacao } from "@/domain/tipos";
import { dataBr, reais } from "@/lib/formato";
import { calcular, gerar } from "../../acoes";
import { CartaoDoPlano } from "./plano";

const CUPONS = [
  { valor: "0", nome: "Sem cupom" },
  { valor: "5", nome: "5%" },
  { valor: "10", nome: "10%" },
  { valor: "15", nome: "15%" },
];

const semChave = <T,>(objeto: Record<string, T>, chave: string) =>
  Object.fromEntries(Object.entries(objeto).filter(([k]) => k !== chave));

/** Guarda as escolhas e mostra o que o servidor calculou. Nenhum preço é feito aqui. */
export function Cotador({
  negociacaoId, ajustesIniciais, calculoInicial, bases, podeTrocarBase, categorias, conflitos,
}: {
  negociacaoId: string;
  ajustesIniciais: Ajustes;
  calculoInicial: { resultado: ResultadoDaCotacao; resumo: string };
  bases: { id: string; nome: string }[];
  podeTrocarBase: boolean;
  categorias: Record<string, string>;
  conflitos: Record<string, string[]>;
}) {
  const [ajustes, setAjustes] = useState(ajustesIniciais);
  const [calculo, setCalculo] = useState(calculoInicial);
  const [recado, setRecado] = useState("");
  /** Planos com a adesão escrita de um jeito que não é valor */
  const [ilegiveis, setIlegiveis] = useState<string[]>([]);
  const [calculando, iniciarCalculo] = useTransition();
  const [gerando, iniciarGeracao] = useTransition();
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ultimoPedido = useRef(0);
  const [aguardando, setAguardando] = useState(false);
  /** Mesma escolha, mesma chave: clique repetido não grava duas cotações */
  const chave = useRef({ de: "", valor: "" });

  const { resultado } = calculo;

  const recalcular = (novos: Ajustes) => {
    const meu = ++ultimoPedido.current;
    setAguardando(false);
    iniciarCalculo(async () => {
      const r = await tentar(() => calcular(negociacaoId, novos));
      // Chegou tarde: já há uma escolha mais nova
      if (meu !== ultimoPedido.current) return;
      if ("falha" in r) return avisar(r.falha);
      if (!("resultado" in r)) return avisar(r.erro ?? "");
      fecharErros();
      if (r.resultado.status === "erro" && r.resultado.codigo === "plano_indisponivel") {
        setRecado("O plano que estava escolhido não existe nessa data ou base. Escolha outro.");
        const semPlano = { ...novos, plano: null };
        setAjustes(semPlano);
        return recalcular(semPlano);
      }
      setCalculo(r);
    });
  };

  const mudar = (parte: Partial<Ajustes>, pausa = 0) => {
    const novos = { ...ajustes, ...parte };
    setAjustes(novos);
    setRecado("");
    clearTimeout(espera.current);
    if (!pausa) return recalcular(novos);
    setAguardando(true);
    espera.current = setTimeout(() => recalcular(novos), pausa);
  };

  const marcar = (plano: string, adicional: string, marcado: boolean) => {
    const rivais = conflitos[adicional] ?? [];
    const outros = (ajustes.adicionais[plano] ?? []).filter((a) => a !== adicional && !(marcado && rivais.includes(a)));
    mudar({ adicionais: { ...ajustes.adicionais, [plano]: marcado ? [...outros, adicional] : outros } });
  };

  const gravar = () => {
    const de = JSON.stringify(ajustes);
    if (chave.current.de !== de) chave.current = { de, valor: crypto.randomUUID() };
    fecharErros();
    iniciarGeracao(async () => {
      const r = await tentar(() => gerar(negociacaoId, ajustes, chave.current.valor, calculo.resumo));
      avisar(r.erro ?? "");
      if ("novo" in r && r.novo) setCalculo(r.novo);
    });
  };

  const planos = resultado.status === "ok" ? resultado.planos : [];
  const escolhido = planos.find((p) => p.selecionado);
  const destaques = new Set(planos.flatMap((p) => p.servicos).filter((s) => !planos.every((p) => p.servicos.includes(s))));
  const atualizando = calculando || aguardando;
  // Só entre os que estão à vista: plano que saiu da comparação não trava o botão
  const adesaoIlegivel = planos.find((p) => ilegiveis.includes(p.plano))?.nome;

  return (
    <div className="pb-40 md:pb-28">
      <div data-tutorial="ajustes" className="flex flex-wrap items-start gap-x-8 gap-y-5">
        <Opcoes
          rotulo="Cupom"
          icone="cupom"
          nome="cupom"
          valor={String(ajustes.cupom_pct ?? 0)}
          opcoes={CUPONS}
          aoMudar={(v) => mudar({ cupom_pct: Number(v) || null })}
        />
        <Entrada
          rotulo="Data da cotação"
          icone="calendario"
          type="date"
          value={ajustes.data}
          onChange={(e) => mudar({ data: e.target.value }, 400)}
          className="w-44"
        />
        {podeTrocarBase && (
          <Selecao rotulo="Base de vendas" icone="bases" value={ajustes.base} onChange={(e) => mudar({ base: e.target.value })} className="w-60 max-w-full">
            {bases.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}
          </Selecao>
        )}
      </div>

      <div className="mt-8 space-y-5">
        {recado && <Aviso tom="atencao">{recado}</Aviso>}

        {resultado.status === "erro" && <Aviso tom="perigo" titulo="Não dá para cotar assim">{MENSAGEM_DE_ERRO[resultado.codigo]}</Aviso>}

        {resultado.status === "fora_da_tabela" && (
          <Aviso tom="atencao" titulo="Veículo fora da tabela">
            <p>{explicarForaDaTabela(resultado, resultado.categoria && (categorias[resultado.categoria] ?? null), reais)}</p>
            <p className="mt-2">Gere a cotação assim mesmo para o contato ficar registrado. Ela fica sem planos e sem link de proposta.</p>
            <BotaoLink href={`/painel/negociacoes/${negociacaoId}/editar`} estilo="secundario" className="mt-4">Corrigir o veículo</BotaoLink>
          </Aviso>
        )}

        {resultado.status === "ok" && (
          <>
            <p className="max-w-3xl">
              Participação de <strong className="dinheiro">{reais(resultado.participacao.valor_centavos)}</strong>
              {resultado.participacao.bps !== null && ` (${(resultado.participacao.bps / 100).toLocaleString("pt-BR")}% da FIPE)`} em qualquer
              plano. O cliente só paga se precisar acionar a proteção.
              {resultado.cobra_rastreador && <strong className="block">Este veículo precisa de rastreador instalado.</strong>}
            </p>
            <div
              data-tutorial="planos"
              role="radiogroup"
              aria-label="Planos disponíveis"
              aria-busy={atualizando}
              className={`grid items-stretch gap-5 ${planos.length > 1 ? "md:grid-cols-2" : "max-w-md"} ${planos.length > 2 ? "xl:grid-cols-3" : ""}`}
            >
              {planos.map((p) => (
                <CartaoDoPlano
                  key={p.plano}
                  plano={p}
                  escolhido={ajustes.plano === p.plano}
                  marcados={ajustes.adicionais[p.plano] ?? []}
                  atualizando={atualizando}
                  destaques={destaques}
                  conflitos={conflitos}
                  aoEscolher={() => mudar({ plano: p.plano })}
                  aoMarcar={(a, marcado) => marcar(p.plano, a, marcado)}
                  adesaoCombinada={ajustes.adesoes[p.plano] ?? null}
                  aoCombinarAdesao={(centavos, texto) => {
                    const ilegivel = centavos === null && texto.trim() !== "";
                    setIlegiveis((atuais) => [...atuais.filter((x) => x !== p.plano), ...(ilegivel ? [p.plano] : [])]);
                    if (ilegivel) return;
                    const resto = semChave(ajustes.adesoes, p.plano);
                    mudar({ adesoes: centavos === null ? resto : { ...resto, [p.plano]: centavos } }, 500);
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {resultado.status !== "erro" && (
        <div data-tutorial="gerar" className="fixed inset-x-0 bottom-0 z-10 border-t border-linha bg-papel lg:left-64">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-3 md:px-8 md:py-4">
            <div aria-live="polite" className={`suave min-w-0 ${atualizando ? "opacity-50" : ""}`}>
              {resultado.status === "fora_da_tabela" ? (
                <p>Cotação sem planos, só para registro.</p>
              ) : escolhido ? (
                <p>
                  <strong>{escolhido.nome}</strong>: <strong className="dinheiro text-lg">{reais(escolhido.mensalidade_final_centavos)}</strong> por mês
                  <span className="dinheiro block text-sm text-grafite">
                    Adesão {reais(escolhido.adesao_final_centavos)}. Vale até {dataBr(resultado.valida_ate)}.
                  </span>
                </p>
              ) : (
                <p>
                  Nenhum plano escolhido.
                  <span className="block text-sm text-grafite">A proposta vai mostrar os {planos.length > 1 ? `${planos.length} planos` : "preços"} para o cliente decidir.</span>
                </p>
              )}
            </div>
            <Botao
              estilo="destaque"
              icone="cotacoes"
              ocupado={gerando}
              disabled={atualizando || adesaoIlegivel !== undefined}
              onClick={gravar}
              className="max-sm:w-full"
            >
              {adesaoIlegivel ? `Confira a adesão do ${adesaoIlegivel}` : "Gerar cotação"}
            </Botao>
          </div>
        </div>
      )}
    </div>
  );
}
