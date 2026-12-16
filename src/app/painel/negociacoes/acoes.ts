"use server";

import { randomBytes } from "node:crypto";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { calcularCotacao, gerarCotacao, montarEntrada, resumoDosPrecos } from "@/application/cotacao";
import { regraDaNegociacao, regraDoMovimento, regraDosAjustes } from "@/application/negociacao";
import { MENSAGEM_DE_ERRO, type Ajustes, type Etapa } from "@/domain/negociacao";
import type { ResultadoDaCotacao } from "@/domain/tipos";
import {
  fontesDePreco, gravadorDeCotacao, lerNegociacao, moverNegociacao, registrarEnvio, salvarNegociacao,
} from "@/infrastructure/supabase/repositorios";
import { exigirSessao, type Perfil } from "@/infrastructure/supabase/sessao";
import { validar, type Retorno } from "@/lib/formulario";

const FALHOU = "Não deu para salvar agora. O que você preencheu continua aqui: tente de novo.";

export async function salvar(_: Retorno, formulario: FormData): Promise<Retorno> {
  await exigirSessao();
  const { dados, erros } = validar(regraDaNegociacao, Object.fromEntries(formulario));
  if (erros) return { erros };
  let id: string;
  try {
    id = await salvarNegociacao(dados);
  } catch (e) {
    console.error(e);
    return { erro: FALHOU };
  }
  const negociacao = `/painel/negociacoes/${id}`;
  return { seguir: { para: formulario.get("depois") ? negociacao : `${negociacao}/cotar`, voltar: `${negociacao}/editar` } };
}

export async function mover(negociacao: string, para: Etapa, motivo?: string): Promise<Retorno> {
  await exigirSessao();
  const { dados, erros } = validar(regraDoMovimento, { negociacao, para, motivo });
  if (erros) return { erros };
  try {
    await moverNegociacao(dados.negociacao, dados.para, dados.motivo);
  } catch (e) {
    console.error(e);
    return { erro: "Não deu para mover a negociação. Tente de novo." };
  }
  refresh();
  return {};
}

export async function marcarEnvio(cotacao: string, meio: "whatsapp" | "link"): Promise<Retorno> {
  await exigirSessao();
  if (!z.uuid().safeParse(cotacao).success || !["whatsapp", "link"].includes(meio)) return { erro: "Cotação inválida." };
  try {
    await registrarEnvio(cotacao, meio);
  } catch (e) {
    console.error(e);
    return { erro: "O envio não ficou registrado no histórico. Mova a negociação à mão, se precisar." };
  }
  refresh();
  return {};
}

/** O vendedor usa a base do cadastro dele; só o administrador escolhe outra (RF07). */
function lerAjustes(recebido: unknown, perfil: Perfil): Ajustes | null {
  const r = regraDosAjustes.safeParse(recebido);
  if (!r.success) return null;
  return perfil.papel === "admin" ? r.data : { ...r.data, base: perfil.base_id };
}

export type Calculo = { resultado: ResultadoDaCotacao; resumo: string } | { falha: string };

export async function calcular(negociacaoId: string, recebido: Ajustes): Promise<Calculo> {
  const perfil = await exigirSessao();
  const ajustes = lerAjustes(recebido, perfil);
  if (!ajustes) return { resultado: { status: "erro", codigo: "entrada_invalida" }, resumo: "" };
  try {
    const negociacao = await lerNegociacao(negociacaoId);
    if (!negociacao) return { falha: "Esta negociação não existe mais." };
    const { resultado } = await calcularCotacao(fontesDePreco, montarEntrada(negociacao, ajustes));
    return { resultado, resumo: resumoDosPrecos(resultado) };
  } catch (e) {
    console.error(e);
    return { falha: "Não deu para calcular agora. Confira a internet e tente de novo." };
  }
}

export type Geracao = { erro: string; novo?: { resultado: ResultadoDaCotacao; resumo: string } };

export async function gerar(negociacaoId: string, recebido: Ajustes, chave: string, resumoVisto: string): Promise<Geracao> {
  const perfil = await exigirSessao();
  const ajustes = lerAjustes(recebido, perfil);
  if (!ajustes || !z.uuid().safeParse(chave).success) return { erro: MENSAGEM_DE_ERRO.entrada_invalida };

  let numero: number;
  try {
    // Com o cliente da sessão: se a negociação for de outro vendedor, não volta nada
    const negociacao = await lerNegociacao(negociacaoId);
    if (!negociacao) return { erro: "Esta negociação não existe mais." };
    const r = await gerarCotacao(
      { fontes: fontesDePreco, gravador: gravadorDeCotacao, sortearToken: () => randomBytes(18).toString("base64url") },
      { negociacao, ajustes, chave, resumoVisto, autor: perfil },
    );
    if (r.situacao === "erro") return { erro: MENSAGEM_DE_ERRO[r.codigo] };
    if (r.situacao === "preco_mudou")
      return {
        erro: "Os preços mudaram desde que você abriu esta tela. Confira os valores novos e gere de novo.",
        novo: { resultado: r.resultado, resumo: resumoDosPrecos(r.resultado) },
      };
    numero = r.numero;
  } catch (e) {
    console.error(e);
    return { erro: "A cotação não foi gravada. Seus ajustes continuam aqui: tente de novo." };
  }
  redirect(`/painel/negociacoes/${negociacaoId}?gerada=${numero}`);
}
