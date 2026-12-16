"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  regraDaBase, regraDaRegional, regraDaTabela, regraDoAdicional, regraDoPlano, regraDoServico, regraDoUsuarioExistente, regraDoUsuarioNovo,
} from "@/application/configuracao";
import { conferirTabela } from "@/domain/tabela";
import type { Configuracao } from "@/domain/tipos";
import {
  atualizarUsuario, criarUsuario, excluirCadastro, listarPerfis, mudarAtivo, salvarPorFuncao, salvarServico, TABELA_DO_CADASTRO, type Cadastro,
} from "@/infrastructure/supabase/cadastros";
import { ErroDoBanco, lerConfiguracao } from "@/infrastructure/supabase/repositorios";
import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { criarId, dataBr, lerReais, reais } from "@/lib/formato";
import { validar, type Retorno } from "@/lib/formulario";

const texto = (f: FormData, campo: string) => String(f.get(campo) ?? "");
const marcados = (f: FormData, campo: string) => f.getAll(campo).map(String);

function lerJson(f: FormData): Record<string, unknown> {
  try {
    return { ...JSON.parse(texto(f, "json")), id: texto(f, "id"), nome: texto(f, "nome") };
  } catch {
    return {};
  }
}

const ehCadastro = (c: string): c is Cadastro => Object.hasOwn(TABELA_DO_CADASTRO, c);

/** Confere os dados, grava e devolve os erros, sem perder o que foi digitado. */
export async function salvar(cadastro: string, _: Retorno, f: FormData): Promise<Retorno> {
  await exigirSessao("admin");
  if (!ehCadastro(cadastro)) return { erro: "Cadastro desconhecido." };
  try {
    const config = await lerConfiguracao();
    const problema = await GRAVADORES[cadastro](f, config);
    if (problema) return problema;
  } catch (e) {
    return explicar(e, "salvar");
  }
  updateTag("catalogo");
  redirect(`/painel/config/${cadastro}?salvo=sim`);
}

type Gravador = (f: FormData, config: Configuracao) => Promise<Retorno | void>;

/** Cadastro novo ganha o id pelo nome, e nunca passa por cima de outro. */
function definirId(informado: string, nome: string, lista: { id: string }[], id = criarId(nome)): { id: string } | { problema: Retorno } {
  if (informado) {
    return lista.some((x) => x.id === informado) ? { id: informado } : { problema: { erro: "Este cadastro foi excluído enquanto você editava." } };
  }
  // "novo" e "nova" são o endereço da tela de criar
  if (!id || id === "novo" || id === "nova") return { problema: { erros: { nome: "Escolha um nome mais específico, com letras ou números." } } };
  return lista.some((x) => x.id === id) ? { problema: { erros: { nome: "Já existe um cadastro com esse nome." } } } : { id };
}

const GRAVADORES: Record<Cadastro, Gravador> = {
  async regionais(f, config) {
    const { dados, erros } = validar(regraDaRegional, { id: texto(f, "id"), nome: texto(f, "nome"), ufs: marcados(f, "ufs") });
    if (erros) return { erros };
    const alvo = definirId(dados.id, dados.nome, config.regionais);
    if ("problema" in alvo) return alvo.problema;
    await salvarPorFuncao("salvar_regional", { p: { ...dados, ...alvo } });
  },

  async bases(f, config) {
    const { dados, erros } = validar(regraDaBase, {
      id: texto(f, "id"), nome: texto(f, "nome"), publico: texto(f, "publico"), regionais: marcados(f, "regionais"),
    });
    if (erros) return { erros };
    const alvo = definirId(dados.id, dados.nome, config.bases);
    if ("problema" in alvo) return alvo.problema;
    await salvarPorFuncao("salvar_base", { p: { ...dados, ...alvo } });
  },

  async servicos(f, config) {
    const { dados, erros } = validar(regraDoServico, {
      id: texto(f, "id"), nome: texto(f, "nome"), tipo: texto(f, "tipo"), descricao: texto(f, "descricao") || null,
    });
    if (erros) return { erros };
    const alvo = definirId(dados.id, dados.nome, config.servicos);
    if ("problema" in alvo) return alvo.problema;
    await salvarServico({ ...dados, ...alvo });
  },

  async adicionais(f, config) {
    const { dados, erros } = validar(regraDoAdicional, {
      id: texto(f, "id"), nome: texto(f, "nome"), preco_centavos: lerReais(texto(f, "preco_centavos")), conflita_com: marcados(f, "conflita_com"),
    });
    if (erros) return { erros };
    const alvo = definirId(dados.id, dados.nome, config.adicionais);
    if ("problema" in alvo) return alvo.problema;
    const p = { ...dados, ...alvo, conflita_com: dados.conflita_com.filter((c) => c !== alvo.id) };
    await salvarPorFuncao("salvar_adicional", { p, aplicar_nos_planos: texto(f, "aplicar") === "sim" });
  },

  async planos(f, config) {
    const { dados, erros } = validar(regraDoPlano, lerJson(f));
    if (erros) return { erros };
    const alvo = definirId(dados.id, dados.nome, config.planos);
    if ("problema" in alvo) return alvo.problema;
    await salvarPorFuncao("salvar_plano", { p: { ...dados, ...alvo } });
  },

  async tabelas(f, config) {
    const { dados, erros } = validar(regraDaTabela, lerJson(f));
    if (erros) return { erros };
    const atual = config.tabelas.find((t) => t.id === dados.id);
    // Sem lista de veículos a regional inteira sairia sem cobertura: a tabela nova herda a da original
    const origem = atual ?? config.tabelas.find((t) => t.id === texto(f, "origem"));
    if (!origem) return { erro: "A tabela de origem não existe mais. Escolha outra para copiar." };
    const regional = atual?.regional ?? dados.regional;
    const alvo = definirId(dados.id, dados.nome, config.tabelas, `${regional}-${dados.vigente_de}`);
    if ("problema" in alvo) return dados.id ? alvo.problema : { erros: { vigente_de: "Já existe uma tabela dessa regional começando nesse dia." } };

    const tabela = { ...dados, ...alvo, regional, lista_de_veiculos: origem.lista_de_veiculos };
    const conferencia = conferirTabela(tabela, config, { reais, data: dataBr });
    if (conferencia.erros.length) return { erro: conferencia.erros.join(" ") };
    await salvarPorFuncao("salvar_tabela", { p: tabela });
  },
};

export async function excluir(cadastro: string, id: string): Promise<Retorno> {
  await exigirSessao("admin");
  if (!ehCadastro(cadastro)) return { erro: "Cadastro desconhecido." };
  try {
    if (cadastro === "tabelas" && (await lerConfiguracao()).tabelas.length === 1)
      return { erro: "Esta é a única tabela, e toda tabela nova nasce como cópia de outra. Crie a próxima antes de excluir." };
    await excluirCadastro(cadastro, id);
  } catch (e) {
    return explicar(e, "excluir");
  }
  updateTag("catalogo");
  redirect(`/painel/config/${cadastro}?salvo=excluido`);
}

export async function salvarUsuario(_: Retorno, f: FormData): Promise<Retorno> {
  const eu = await exigirSessao("admin");
  const id = texto(f, "id");
  if (id && !z.uuid().safeParse(id).success) return { erro: "Usuário desconhecido." };

  const souEu = id === eu.id;
  const { dados, erros } = validar(id ? regraDoUsuarioExistente : regraDoUsuarioNovo, {
    ...Object.fromEntries(f),
    // O próprio papel não sai daqui, nem por engano: sempre sobra um administrador
    ...(souEu ? { papel: eu.papel } : {}),
    ativo: true,
  });
  if (erros) return { erros };
  try {
    const [{ bases }, perfis] = await Promise.all([lerConfiguracao(), listarPerfis()]);
    if (!bases.some((b) => b.id === dados.base_id)) return { erros: { base_id: "Escolha a base." } };
    if (perfis.some((p) => p.email === dados.email && p.id !== id)) return { erros: { email: "Já existe um usuário com esse e-mail." } };
    if (id) {
      const atual = perfis.find((p) => p.id === id);
      if (!atual) return { erro: "Usuário desconhecido." };
      // O acesso muda só na lista: editar os dados de quem está sem acesso não o devolve
      await atualizarUsuario(id, { ...dados, ativo: atual.ativo });
    } else {
      await criarUsuario(dados);
    }
  } catch (e) {
    return explicar(e, "salvar");
  }
  redirect("/painel/config/usuarios?salvo=sim");
}

export async function mudarAcesso(id: string, ativo: boolean): Promise<Retorno> {
  const eu = await exigirSessao("admin");
  if (!z.uuid().safeParse(id).success || typeof ativo !== "boolean") return { erro: "Usuário desconhecido." };
  if (id === eu.id) return { erro: "Você não pode tirar o próprio acesso. Peça a outro administrador." };
  try {
    await mudarAtivo(id, ativo);
  } catch (e) {
    return explicar(e, "salvar");
  }
  revalidatePath("/painel/config/usuarios");
  return {};
}

function explicar(e: unknown, fazendo: "salvar" | "excluir"): Retorno {
  const codigo = e instanceof ErroDoBanco ? e.codigo : "";
  if (codigo === "23503")
    return {
      erro:
        fazendo === "excluir"
          ? "Não dá para excluir: este cadastro está em uso por outro (base, plano, tabela de preços ou usuário). Tire o vínculo antes."
          : "Um dos itens escolhidos não existe mais. Atualize a página e escolha de novo.",
    };
  if (codigo === "23505") return { erro: "Já existe um cadastro igual a este." };
  if (codigo === "email_exists") return { erros: { email: "Já existe um usuário com esse e-mail." } };
  if (codigo === "weak_password") return { erros: { senha: "Essa senha é fácil de adivinhar. Use outra." } };
  console.error(e);
  return { erro: `Não deu para ${fazendo} agora. Nada foi perdido: tente de novo.` };
}
