import "server-only";
import type { z } from "zod";
import type { regraDoUsuario } from "@/application/configuracao";
import { clienteDaSessao, clienteSecreto } from "./clientes";
import { ErroDoBanco } from "./repositorios";
import type { Perfil } from "./sessao";

type Funcao = "salvar_regional" | "salvar_base" | "salvar_adicional" | "salvar_plano" | "salvar_tabela";

/** As escritas passam pelo cliente da sessão: se não for administrador, o banco também recusa. */
export async function salvarPorFuncao(funcao: Funcao, argumentos: Record<string, unknown>) {
  const { error } = await (await clienteDaSessao()).rpc(funcao, argumentos);
  if (error) throw new ErroDoBanco(error.code, error.message);
}

export async function salvarServico(servico: { id: string; nome: string; tipo: string; descricao: string | null }) {
  const { error } = await (await clienteDaSessao()).from("servicos").upsert(servico);
  if (error) throw new ErroDoBanco(error.code, error.message);
}

export const TABELA_DO_CADASTRO = {
  regionais: "regionais",
  bases: "bases",
  servicos: "servicos",
  adicionais: "adicionais",
  planos: "planos",
  tabelas: "tabelas_preco",
} as const;

export type Cadastro = keyof typeof TABELA_DO_CADASTRO;

export async function excluirCadastro(cadastro: Cadastro, id: string) {
  const banco = await clienteDaSessao();
  const { error } = await banco.from(TABELA_DO_CADASTRO[cadastro]).delete().eq("id", id);
  if (error) throw new ErroDoBanco(error.code, error.message);
}

// ---------------------------------------------------------------- usuários
type DadosDoUsuario = z.infer<typeof regraDoUsuario>;

export async function listarPerfis(): Promise<Perfil[]> {
  const { data, error } = await (await clienteDaSessao()).from("perfis").select("*").order("nome").returns<Perfil[]>();
  if (error) throw new ErroDoBanco(error.code, error.message);
  return data;
}

/** Cria o login e o perfil, que já nasce com acesso (padrão do banco). Se o perfil falhar, desfaz o login para não sobrar conta pela metade. */
export async function criarUsuario({ senha, ...perfil }: DadosDoUsuario & { senha: string }) {
  const banco = clienteSecreto();
  const { data, error } = await banco.auth.admin.createUser({ email: perfil.email, password: senha, email_confirm: true });
  if (error) throw new ErroDoBanco(error.code ?? "", error.message);
  const gravado = await banco.from("perfis").insert({ id: data.user.id, ...perfil });
  if (gravado.error) {
    await banco.auth.admin.deleteUser(data.user.id);
    throw new ErroDoBanco(gravado.error.code, gravado.error.message);
  }
}

/** Único lugar que muda o acesso: editar os dados nunca o devolve. Sem ele, o banco para de responder na hora (privado.papel). */
export async function mudarAtivo(id: string, ativo: boolean) {
  const { data, error } = await (await clienteDaSessao()).from("perfis").update({ ativo }).eq("id", id).select("id");
  if (error) throw new ErroDoBanco(error.code, error.message);
  if (!data.length) throw new ErroDoBanco("P0002", "perfil não encontrado");
}

/** O perfil muda antes do login. Se o login recusar (e-mail repetido, senha fraca), o perfil volta. */
export async function atualizarUsuario(id: string, { senha, ...perfil }: DadosDoUsuario & { senha: string }) {
  const banco = await clienteDaSessao();
  const antes = await banco.from("perfis").select("nome, email, whatsapp, papel, base_id").eq("id", id).single();
  if (antes.error) throw new ErroDoBanco(antes.error.code, antes.error.message);
  const gravado = await banco.from("perfis").update(perfil).eq("id", id).select("id");
  if (gravado.error) throw new ErroDoBanco(gravado.error.code, gravado.error.message);
  if (!gravado.data.length) throw new ErroDoBanco("P0002", "perfil não encontrado");

  const { error } = await clienteSecreto().auth.admin.updateUserById(id, {
    email: perfil.email,
    email_confirm: true,
    ...(senha ? { password: senha } : {}),
  });
  if (error) {
    await banco.from("perfis").update(antes.data).eq("id", id);
    throw new ErroDoBanco(error.code ?? "", error.message);
  }
}
