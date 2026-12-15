import "server-only";
import type { FontesDePreco, GravadorDeCotacao } from "@/application/cotacao";
import type { DadosDaNegociacao } from "@/application/negociacao";
import { normalizar } from "@/domain/motor/basico";
import { ETAPAS_ABERTAS, type Cotacao, type Etapa, type Negociacao } from "@/domain/negociacao";
import type { Configuracao, MarcaDaLista } from "@/domain/tipos";
import { clienteDaSessao, clienteSecreto } from "./clientes";

interface Resposta<T> {
  data: T | null;
  error: { message: string; code?: string } | null;
}

/** Guarda o código do Postgres, para a tela explicar o que houve. */
export class ErroDoBanco extends Error {
  constructor(public codigo: string, mensagem: string) {
    super(`banco: ${codigo} ${mensagem}`);
  }
}

function dados<T>({ data, error }: Resposta<T>): T {
  if (error) throw new ErroDoBanco(error.code ?? "", error.message);
  return data as T;
}

export async function lerConfiguracao(): Promise<Configuracao> {
  const banco = await clienteDaSessao();
  return dados(await banco.rpc("ler_configuracao"));
}

export const fontesDePreco: FontesDePreco = {
  lerConfiguracao,
  async lerVeiculosDaMarca(marca) {
    const banco = await clienteDaSessao();
    return dados<MarcaDaLista[]>(
      await banco
        .from("veiculo_marcas")
        .select("lista, categoria:categoria_id, marca, ano_minimo, familias, versoes")
        .eq("marca_normalizada", normalizar(marca))
        .returns<MarcaDaLista[]>(),
    );
  },
};

export const gravadorDeCotacao: GravadorDeCotacao = {
  async gravar(p) {
    const linhas = dados<{ id: string; numero: number; token: string }[]>(
      await clienteSecreto().rpc("gravar_cotacao", { p }),
    );
    if (!linhas[0]) throw new Error("banco: a cotação não foi gravada");
    return linhas[0];
  },
};

/** Nomes de marca conhecidos, para sugerir na digitação à mão. */
export async function lerNomesDeMarcas(): Promise<string[]> {
  const banco = await clienteDaSessao();
  const linhas = dados(await banco.from("veiculo_marcas").select("marca"));
  return [...new Set(linhas.map((l) => l.marca as string))].sort((a, b) => a.localeCompare(b));
}

// ------------------------------------------------------------- negociações
export type NegociacaoNaLista = Negociacao & {
  vendedor: { nome: string } | null;
  cotacoes: Pick<Cotacao, "id" | "numero" | "token" | "status" | "valida_ate" | "mensalidade_centavos">[];
};

const COM_RESUMO =
  "*, vendedor:perfis(nome), cotacoes(id, numero, token, status, valida_ate, mensalidade_centavos)";

export async function listarNegociacoes(etapas: Etapa[], limite: number): Promise<NegociacaoNaLista[]> {
  const banco = await clienteDaSessao();
  return dados(
    await banco
      .from("negociacoes")
      .select(COM_RESUMO)
      .in("etapa", etapas)
      .order("atualizado_em", { ascending: false })
      .order("numero", { referencedTable: "cotacoes", ascending: false })
      .limit(limite)
      .returns<NegociacaoNaLista[]>(),
  );
}

export async function lerNegociacao(id: string): Promise<(Negociacao & { vendedor: { nome: string } | null }) | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const banco = await clienteDaSessao();
  return dados(await banco.from("negociacoes").select("*, vendedor:perfis(nome)").eq("id", id).maybeSingle());
}

export async function lerCotacoesDaNegociacao(id: string): Promise<Cotacao[]> {
  const banco = await clienteDaSessao();
  return dados(
    await banco.from("cotacoes").select("*").eq("negociacao_id", id).order("numero", { ascending: false }).returns<Cotacao[]>(),
  );
}

export async function salvarNegociacao(p: DadosDaNegociacao): Promise<string> {
  const banco = await clienteDaSessao();
  return dados(await banco.rpc("salvar_negociacao", { p }));
}

export async function moverNegociacao(negociacao: string, para: Etapa, motivo?: string) {
  const banco = await clienteDaSessao();
  dados(await banco.rpc("mover_negociacao", { negociacao, para, motivo }));
}

export async function registrarEnvio(cotacao: string, meio: "whatsapp" | "link") {
  const banco = await clienteDaSessao();
  dados(await banco.rpc("registrar_envio", { cotacao, meio }));
}

export interface Evento {
  id: number;
  tipo: "criada" | "editada" | "cotacao" | "envio" | "etapa" | "visualizacao";
  detalhe: string | null;
  criado_em: string;
  cotacao: { numero: number } | null;
}

export async function lerEventos(negociacao: string): Promise<Evento[]> {
  const banco = await clienteDaSessao();
  return dados(
    await banco
      .from("negociacao_eventos")
      .select("id, tipo, detalhe, criado_em, cotacao:cotacoes(numero)")
      .eq("negociacao_id", negociacao)
      .order("id", { ascending: false })
      .limit(50)
      .returns<Evento[]>(),
  );
}

export type CotacaoNoHistorico = Cotacao & {
  negociacao: Pick<Negociacao, "id" | "cliente_nome" | "placa" | "etapa"> & { vendedor: { nome: string } | null };
};

export const COTACOES_POR_PAGINA = 20;

async function lerEnviadasDesde(desde: string): Promise<string[]> {
  const banco = await clienteDaSessao();
  const eventos = dados<{ cotacao_id: string }[]>(
    await banco.from("negociacao_eventos").select("cotacao_id").eq("tipo", "envio").gte("criado_em", desde).order("id", { ascending: false }).limit(1000),
  );
  return [...new Set(eventos.map((e) => e.cotacao_id))];
}

export async function buscarCotacoes({ busca, pagina, enviadasDesde }: { busca: string; pagina: number; enviadasDesde: string | null }) {
  const banco = await clienteDaSessao();
  let consulta = banco
    .from("cotacoes")
    .select("*, negociacao:negociacoes!inner(id, cliente_nome, placa, etapa, vendedor:perfis(nome))", { count: "exact" })
    .order("numero", { ascending: false })
    .range((pagina - 1) * COTACOES_POR_PAGINA, pagina * COTACOES_POR_PAGINA - 1);

  if (enviadasDesde) consulta = consulta.in("id", await lerEnviadasDesde(enviadasDesde));

  const termo = busca.trim();
  if (/^\d{1,9}$/.test(termo)) {
    consulta = consulta.eq("numero", Number(termo));
  } else if (termo) {
    // Tira o que tem significado no filtro do PostgREST e no LIKE
    const seguro = termo.replace(/[%_,()"'\\*]/g, " ").trim();
    const placa = termo.toUpperCase().replace(/[^A-Z0-9]/g, "");
    consulta = consulta.or(`cliente_nome.ilike."%${seguro}%",placa.eq."${placa}"`, { referencedTable: "negociacao" });
  }
  const { data, error, count } = await consulta.returns<CotacaoNoHistorico[]>();
  // Página além do fim não é falha
  if (error && error.code !== "PGRST103") throw new ErroDoBanco(error.code, error.message);
  return { itens: data ?? [], total: count ?? 0 };
}

/** RF16. "Enviada" é a cotação com envio no histórico, e venda é a que está em Venda e chegou lá no período. */
export async function lerNumerosDoInicio(desde: string) {
  const banco = await clienteDaSessao();
  const [abertas, vendas, enviadas] = await Promise.all([
    banco.from("negociacoes").select("*", { count: "exact", head: true }).in("etapa", ETAPAS_ABERTAS),
    banco
      .from("negociacao_eventos")
      .select("negociacao_id, negociacao:negociacoes!inner(etapa)")
      .eq("tipo", "etapa")
      .eq("detalhe", "venda")
      .eq("negociacao.etapa", "venda")
      .gte("criado_em", desde)
      .limit(1000),
    lerEnviadasDesde(desde),
  ]);
  dados(abertas);
  return {
    abertas: abertas.count ?? 0,
    vendas: new Set(dados(vendas).map((e) => e.negociacao_id)).size,
    enviadas: enviadas.length,
  };
}

// ------------------------------------------------------- proposta pública
/** Lê pelo link, sem login. Quem mostra escolhe os campos: nunca repasse o objeto inteiro ao navegador. */
export async function lerCotacaoPeloToken(token: string): Promise<Cotacao | null> {
  if (!/^[\w-]{22,64}$/.test(token)) return null;
  return dados(
    await clienteSecreto().from("cotacoes").select("*").eq("token", token).eq("status", "ok").maybeSingle<Cotacao>(),
  );
}

/** Uma visualização por hora basta para o vendedor saber que o cliente abriu. */
export async function registrarVisualizacao(cotacao: Pick<Cotacao, "id" | "negociacao_id">) {
  const banco = clienteSecreto();
  const umaHoraAtras = new Date(Date.now() - 3_600_000).toISOString();
  const { count } = await banco
    .from("negociacao_eventos")
    .select("*", { count: "exact", head: true })
    .eq("cotacao_id", cotacao.id)
    .eq("tipo", "visualizacao")
    .gte("criado_em", umaHoraAtras);
  if (count) return;
  await banco.from("negociacao_eventos").insert({ negociacao_id: cotacao.negociacao_id, cotacao_id: cotacao.id, tipo: "visualizacao" });
}
