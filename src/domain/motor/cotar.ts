import type {
  Base,
  CodigoDeErro,
  Configuracao,
  EntradaDaCotacao,
  Faixa,
  MarcaDaLista,
  Plano,
  PlanoCotado,
  Regional,
  ResultadoComErro,
  ResultadoDaCotacao,
  ResultadoOk,
  TabelaDePrecos,
} from "../tipos";
import { centavosValidos, dataValida, dividirArredondando, somarDias } from "./basico";
import { acharNaLista, CATEGORIAS_DO_TIPO } from "./categoria";

export const CUPONS = [5, 10, 15] as const;
export const DIAS_DE_VALIDADE = 7;

const erro = (codigo: CodigoDeErro): ResultadoComErro => ({ status: "erro", codigo });

/** Calcula a cotação pelas regras R1 a R25 do playbook. Não lê relógio, banco nem rede. */
export function cotar(
  entrada: EntradaDaCotacao,
  config: Configuracao,
  veiculos: MarcaDaLista[],
): ResultadoDaCotacao {
  if (!entradaValida(entrada)) return erro("entrada_invalida");

  const local = acharTabela(entrada, config);
  if ("status" in local) return local;
  const { regional, tabela } = local;

  const fora = (
    motivo: "nao_coberto" | "ano_nao_coberto" | "sem_faixa" | "acima_do_teto",
    categoria: string | null,
    extra: { teto_centavos?: number; cobre_desde?: number } = {},
  ): ResultadoDaCotacao => ({
    status: "fora_da_tabela",
    regional: regional.id,
    tabela: tabela.id,
    categoria,
    motivo,
    teto_centavos: extra.teto_centavos ?? null,
    cobre_desde: extra.cobre_desde ?? null,
  });

  // R5 a R9
  let categoria = "caminhao";
  if (entrada.tipo !== "caminhao") {
    const achada = acharNaLista(veiculos, config.categorias, {
      lista: tabela.lista_de_veiculos,
      tipo: entrada.tipo,
      marca: entrada.marca,
      modelo: entrada.modelo,
    });
    if (!achada) return fora("nao_coberto", null);
    categoria = achada.categoria;
    if (achada.ano_minimo && entrada.ano_modelo && entrada.ano_modelo < achada.ano_minimo)
      return fora("ano_nao_coberto", categoria, { cobre_desde: achada.ano_minimo });
  }

  // R10 e R11: o teto sai das faixas, porque o administrador pode editá-las
  const fipe = entrada.valor_fipe_centavos;
  const faixas = tabela.faixas.filter((f) => f.categoria === categoria);
  if (faixas.length === 0) return fora("sem_faixa", categoria);
  const teto = Math.max(...faixas.map((f) => f.fipe_ate_centavos));
  if (fipe > teto) return fora("acima_do_teto", categoria, { teto_centavos: teto });
  const faixa = faixas.find((f) => f.fipe_de_centavos <= fipe && fipe <= f.fipe_ate_centavos);
  if (!faixa) return erro("sem_plano_na_faixa");

  // R12 e R13
  const planos = config.planos
    .filter((p) => faixa.mensalidades[p.id] !== undefined && p.regionais.includes(regional.id))
    .sort((a, b) => a.ordem - b.ordem);
  if (planos.length === 0) return erro("sem_plano_na_faixa");
  if (entrada.plano && !planos.some((p) => p.id === entrada.plano)) return erro("plano_indisponivel");

  // R14
  const adesaoDeTabela = faixa.adesao_centavos ?? tabela.adesao_padrao_centavos;

  const cotados: PlanoCotado[] = [];
  for (const plano of planos) {
    const cotado = cotarPlano(plano, { entrada, config, regional: regional.id, faixa, adesaoDeTabela });
    if (!cotado) return erro("adicionais_conflitantes");
    cotados.push(cotado);
  }

  return {
    status: "ok",
    regional: regional.id,
    tabela: tabela.id,
    categoria,
    faixa: [faixa.fipe_de_centavos, faixa.fipe_ate_centavos],
    participacao: calcularParticipacao(faixa, fipe),
    cobra_rastreador: faixa.cobra_rastreador,
    adesao_final_centavos: cotados.find((p) => p.selecionado)?.adesao_final_centavos ?? adesaoDeTabela,
    planos: cotados,
    valida_ate: somarDias(entrada.data, DIAS_DE_VALIDADE),
  };
}

function entradaValida(e: EntradaDaCotacao): boolean {
  return (
    dataValida(e.data) &&
    Object.hasOwn(CATEGORIAS_DO_TIPO, e.tipo) &&
    centavosValidos(e.valor_fipe_centavos) &&
    (e.cupom_pct == null || (CUPONS as readonly number[]).includes(e.cupom_pct)) &&
    Object.values(e.adesoes ?? {}).every(centavosValidos)
  );
}

/** R1 a R4 */
function acharTabela(
  entrada: EntradaDaCotacao,
  config: Configuracao,
): { regional: Regional; tabela: TabelaDePrecos } | ResultadoComErro {
  const base = config.bases.find((b) => b.id === entrada.base);
  if (!base) return erro("base_inexistente");

  const regional = acharRegional(entrada.uf, base, config.regionais);
  if ("status" in regional) return regional;
  if (!base.regionais.includes(regional.id)) return erro("regional_fora_da_base");

  const tabela = tabelaEmVigor(config.tabelas, regional.id, entrada.data);
  return tabela ? { regional, tabela } : erro("sem_tabela_vigente");
}

/** R4: entre as que valem no dia, a que começou por último. */
export function tabelaEmVigor(tabelas: TabelaDePrecos[], regional: string, data: string): TabelaDePrecos | undefined {
  return tabelas
    .filter((t) => t.regional === regional && t.vigente_de <= data && (!t.vigente_ate || data <= t.vigente_ate))
    .sort((a, b) => b.vigente_de.localeCompare(a.vigente_de))[0];
}

function acharRegional(uf: string | null | undefined, base: Base, regionais: Regional[]): Regional | ResultadoComErro {
  const sigla = uf?.trim().toUpperCase();
  if (sigla) return regionais.find((r) => r.ufs.includes(sigla)) ?? erro("uf_sem_regional");
  if (base.regionais.length !== 1) return erro("uf_obrigatoria");
  return regionais.find((r) => r.id === base.regionais[0]) ?? erro("uf_obrigatoria");
}

/** R15 */
function calcularParticipacao(faixa: Faixa, fipe: number): ResultadoOk["participacao"] {
  const p = faixa.participacao;
  return p.tipo === "fixa"
    ? { tipo: "fixa", bps: null, valor_centavos: p.centavos }
    : { tipo: "percentual", bps: p.bps, valor_centavos: dividirArredondando(fipe * p.bps, 10_000) };
}

/** R18 a R23. Devolve null se houver adicionais que se excluem (R21). */
function cotarPlano(
  plano: Plano,
  ctx: {
    entrada: EntradaDaCotacao;
    config: Configuracao;
    regional: string;
    faixa: Faixa;
    adesaoDeTabela: number;
  },
): PlanoCotado | null {
  const { entrada, config, faixa, adesaoDeTabela } = ctx;
  const composicao = plano.composicao[ctx.regional] ?? { servicos: [], adicionais: [] };
  const pedidos = entrada.adicionais?.[plano.id] ?? [];

  const adicionais = composicao.adicionais.map(({ adicional, preco_centavos }) => ({
    id: adicional,
    nome: config.adicionais.find((a) => a.id === adicional)?.nome ?? adicional,
    preco_centavos,
    marcado: pedidos.includes(adicional),
  }));
  const marcados = adicionais.filter((a) => a.marcado);
  const conflita = marcados.some((a) =>
    config.adicionais.find((x) => x.id === a.id)?.conflita_com.some((outro) => marcados.some((m) => m.id === outro)),
  );
  if (conflita) return null;

  const original = faixa.mensalidades[plano.id] ?? 0;
  const extras = marcados.reduce((soma, a) => soma + a.preco_centavos, 0);
  const cupom = entrada.cupom_pct ?? null;

  return {
    plano: plano.id,
    nome: plano.nome,
    descricao: plano.descricao,
    selecionado: plano.id === entrada.plano,
    servicos: composicao.servicos.map(({ servico, detalhe }) => {
      const nome = config.servicos.find((s) => s.id === servico)?.nome ?? servico;
      return detalhe ? `${nome} — ${detalhe}` : nome;
    }),
    adicionais,
    mensalidade_original_centavos: original,
    adicionais_centavos: extras,
    cupom_pct: cupom,
    mensalidade_final_centavos: cupom ? dividirArredondando((original + extras) * (100 - cupom), 100) : original + extras,
    adesao_original_centavos: adesaoDeTabela,
    adesao_final_centavos: entrada.adesoes?.[plano.id] ?? adesaoDeTabela,
  };
}
