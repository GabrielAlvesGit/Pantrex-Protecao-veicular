import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import { calcularCotacao, gerarCotacao, montarEntrada, resumoDosPrecos, type FontesDePreco } from "@/application/cotacao";
import { normalizar } from "@/domain/motor/basico";
import { cotar } from "@/domain/motor/cotar";
import { paraConferencia } from "@/domain/motor/conferencia";
import type { Ajustes, Negociacao } from "@/domain/negociacao";
import type { Configuracao, MarcaDaLista } from "@/domain/tipos";
import { carregarAmbiente, clienteDoServidor, clientePublico, variavel } from "../scripts/ambiente";
import { casosDaAmostra, casosOficiais } from "./apoio";

/** Roda contra o Supabase de verdade, só quando a máquina tem os acessos. */
const temAcesso = existsSync(".env.local") && existsSync(".env.testes");

const TABELAS = [
  "regionais", "regional_ufs", "bases", "base_regionais", "categorias", "servicos", "adicionais", "adicional_conflitos",
  "planos", "plano_regionais", "plano_servicos", "plano_adicionais", "veiculo_marcas", "tabelas_preco", "faixas",
  "faixa_mensalidades", "perfis", "negociacoes", "cotacoes", "negociacao_eventos",
];

describe.runIf(temAcesso)("banco", { timeout: 60_000 }, () => {
  let servidor: SupabaseClient, anonimo: SupabaseClient, admin: SupabaseClient, vendedor: SupabaseClient, outra: SupabaseClient;
  let negociacao: string, cotacao: { id: string; numero: number; token: string };
  let vendedorId: string;

  const entrar = async (chave: string) => {
    const c = clientePublico();
    const { data, error } = await c.auth.signInWithPassword({ email: variavel(`${chave}_EMAIL`), password: variavel(`${chave}_SENHA`) });
    if (error) throw new Error(error.message);
    return { c, id: data.user.id };
  };
  const pedido = () => ({
    token: randomUUID().replaceAll("-", ""), chave: randomUUID(), negociacao_id: negociacao, criado_por: vendedorId,
    status: "ok", data: "2026-12-14", valida_ate: "2026-12-21", mensalidade_centavos: 1, retrato: { teste: true },
  });

  beforeAll(async () => {
    carregarAmbiente();
    servidor = clienteDoServidor();
    anonimo = clientePublico();
    const v = await entrar("VENDEDOR");
    vendedor = v.c;
    vendedorId = v.id;
    admin = (await entrar("ADMIN")).c;
    outra = (await entrar("VENDEDOR2")).c;

    // Uma negociação só, reaproveitada entre execuções, porque cotação não se apaga
    const nome = "Teste QA Banco";
    const { data: existente } = await vendedor.from("negociacoes").select("id").eq("cliente_nome", nome).limit(1);
    negociacao = existente?.[0]?.id ?? (
      await vendedor.rpc("salvar_negociacao", {
        p: { cliente_nome: nome, cliente_celular: "11900000009", tipo: "carro", marca: "Fiat", modelo: "UNO ATTRACTIVE 1.0 Fire Flex 8V 5p", ano_modelo: 2020, valor_fipe_centavos: 4500000, uf: "SP" },
      })
    ).data;
    cotacao = await gerar();
  });

  /** O caminho de verdade, com a chave sempre igual: rodar de novo devolve a mesma cotação */
  const gerar = async () => {
    const fontes: FontesDePreco = {
      lerConfiguracao: async () => (await vendedor.rpc("ler_configuracao")).data,
      lerVeiculosDaMarca: async (m) =>
        (await vendedor.from("veiculo_marcas").select("lista, categoria:categoria_id, marca, ano_minimo, familias, versoes").eq("marca_normalizada", normalizar(m))).data as MarcaDaLista[],
    };
    const dados = (await vendedor.from("negociacoes").select("*").eq("id", negociacao).single()).data as Negociacao;
    const ajustes: Ajustes = { data: "2026-12-14", base: "ligados-internos", plano: null, adicionais: {}, adesoes: {}, cupom_pct: null };
    const { resultado } = await calcularCotacao(fontes, montarEntrada(dados, ajustes));
    const r = await gerarCotacao(
      {
        fontes,
        sortearToken: () => randomUUID().replaceAll("-", ""),
        gravador: {
          gravar: async (p) => {
            const { data, error } = await servidor.rpc("gravar_cotacao", { p });
            if (error) throw new Error(error.message);
            return data[0];
          },
        },
      },
      {
        negociacao: dados, ajustes, resumoVisto: resumoDosPrecos(resultado), chave: "00000000-0000-4000-8000-000000000001",
        autor: { id: vendedorId, nome: "Rafael Moura", whatsapp: "11900000002" },
      },
    );
    if (r.situacao !== "gerada") throw new Error(r.situacao);
    return { id: r.id, numero: r.numero, token: r.token };
  };

  it("sem login, nenhuma tabela responde nem aceita escrita", async () => {
    for (const t of TABELAS) {
      const lido = await anonimo.from(t).select("*").limit(1);
      expect(lido.error?.code, `ler ${t}`).toBe("42501");
      const escrito = await anonimo.from(t).insert({});
      expect(escrito.error, `escrever ${t}`).not.toBeNull();
    }
    for (const f of ["ler_configuracao", "salvar_regional", "gravar_cotacao", "salvar_negociacao"])
      expect((await anonimo.rpc(f, f === "ler_configuracao" ? {} : { p: {} })).error?.code, f).toBe("42501");
  });

  it("os casos batem com a configuração lida do banco", async () => {
    const config = (await vendedor.rpc("ler_configuracao")).data as Configuracao;
    const porMarca = new Map<string, MarcaDaLista[]>();
    const marca = async (nome: string) => {
      const chave = normalizar(nome);
      if (!porMarca.has(chave)) {
        const { data } = await vendedor.from("veiculo_marcas")
          .select("lista, categoria:categoria_id, marca, ano_minimo, familias, versoes").eq("marca_normalizada", chave);
        porMarca.set(chave, data as MarcaDaLista[]);
      }
      return porMarca.get(chave)!;
    };
    for (const caso of [...casosOficiais, ...casosDaAmostra])
      expect(paraConferencia(cotar(caso.entrada, config, await marca(caso.entrada.marca))), JSON.stringify(caso.entrada)).toEqual(caso.esperado);
  });

  it("vendedor lê a configuração, mas não escreve nela", async () => {
    expect((await vendedor.from("planos").select("id")).data).toHaveLength(3);
    expect((await vendedor.from("adicionais").update({ preco_centavos: 1 }).eq("id", "vidros_75").select()).data).toEqual([]);
    expect((await vendedor.from("servicos").insert({ id: "x", nome: "x", tipo: "beneficio" })).error?.code).toBe("42501");
    expect((await vendedor.from("faixa_mensalidades").delete().gte("faixa_id", 0).select()).data).toEqual([]);
    expect((await vendedor.rpc("salvar_regional", { p: { id: "nova", nome: "Nova", ufs: ["SP"] } })).error).not.toBeNull();
    expect((await servidor.from("adicionais").select("preco_centavos").eq("id", "vidros_75").single()).data?.preco_centavos).toBe(6000);
  });

  it("vendedor não muda o próprio papel nem vê o perfil dos outros", async () => {
    expect((await vendedor.from("perfis").update({ papel: "admin" }).eq("id", vendedorId).select()).data).toEqual([]);
    expect((await vendedor.from("perfis").select("id")).data).toEqual([{ id: vendedorId }]);
    expect((await admin.from("perfis").select("id")).data!.length).toBeGreaterThanOrEqual(3);
  });

  it("uma vendedora não vê nem mexe na negociação de outro; o administrador vê", async () => {
    expect((await outra.from("negociacoes").select("id").eq("id", negociacao)).data).toEqual([]);
    expect((await outra.from("cotacoes").select("id").eq("id", cotacao.id)).data).toEqual([]);
    expect((await outra.from("negociacao_eventos").select("id").eq("negociacao_id", negociacao)).data).toEqual([]);
    expect((await outra.rpc("mover_negociacao", { negociacao, para: "venda" })).error).not.toBeNull();
    expect((await outra.rpc("registrar_envio", { cotacao: cotacao.id, meio: "link" })).error).not.toBeNull();
    expect((await admin.from("negociacoes").select("id").eq("id", negociacao)).data).toHaveLength(1);
  });

  it("vendedor não passa a negociação para outro nome", async () => {
    const { data } = await admin.from("perfis").select("id").neq("id", vendedorId).limit(1);
    expect((await vendedor.from("negociacoes").update({ vendedor_id: data![0]!.id }).eq("id", negociacao)).error?.code).toBe("42501");
  });

  it("o histórico é do banco: não dá para forjar evento nem data, e toda mudança fica registrada", async () => {
    const forjado = { negociacao_id: negociacao, tipo: "envio", criado_em: "2020-01-01" };
    for (const c of [vendedor, admin]) {
      expect((await c.from("negociacao_eventos").insert(forjado)).error?.code).toBe("42501");
      expect((await c.from("negociacoes").update({ criado_em: "2020-01-01" }).eq("id", negociacao)).error?.code).toBe("42501");
      expect((await c.from("negociacoes").update({ atualizado_em: "2020-01-01" }).eq("id", negociacao)).error?.code).toBe("42501");
    }
    const etapas = async () =>
      (await vendedor.from("negociacao_eventos").select("detalhe").eq("negociacao_id", negociacao).eq("tipo", "etapa").order("id")).data!;
    await vendedor.rpc("mover_negociacao", { negociacao, para: "cotacao" });
    const antes = (await etapas()).length;
    // Direto na tabela, sem passar pela função
    expect((await vendedor.from("negociacoes").update({ etapa: "venda" }).eq("id", negociacao)).error).toBeNull();
    expect((await vendedor.rpc("registrar_envio", { cotacao: cotacao.id, meio: "link" })).error).toBeNull();
    expect((await etapas()).slice(antes)).toEqual([{ detalhe: "venda" }]);
    expect((await vendedor.rpc("mover_negociacao", { negociacao, para: "perdida", motivo: " " })).error?.code).toBe("23514");
    await vendedor.rpc("mover_negociacao", { negociacao, para: "perdida", motivo: "Achou caro" });
    await vendedor.from("negociacoes").update({ motivo_perda: "Vendeu o carro" }).eq("id", negociacao);
    expect((await etapas()).slice(-2)).toEqual([{ detalhe: "perdida: Achou caro" }, { detalhe: "perdida: Vendeu o carro" }]);
  });

  it("ninguém logado grava cotação direto: só o servidor", async () => {
    for (const c of [vendedor, admin]) {
      expect((await c.from("cotacoes").insert(pedido())).error?.code).toBe("42501");
      expect((await c.rpc("gravar_cotacao", { p: pedido() })).error?.code).toBe("42501");
    }
  });

  it("R26 a cotação não muda nem é apagada, nem com a chave do servidor", async () => {
    expect((await servidor.from("cotacoes").update({ mensalidade_centavos: 2 }).eq("id", cotacao.id)).error?.message).toMatch(/não pode ser alterada/);
    expect((await servidor.from("cotacoes").delete().eq("id", cotacao.id)).error?.message).toMatch(/não pode ser alterada/);
    expect((await servidor.from("negociacoes").delete().eq("id", negociacao)).error).not.toBeNull();
  });

  it("repetir o mesmo pedido devolve a mesma cotação", async () => {
    expect(await gerar()).toEqual(cotacao);
  });

  it("entrar de novo derruba a sessão anterior na hora", async () => {
    const antiga = vendedor;
    expect((await antiga.from("perfis").select("id")).data).toEqual([{ id: vendedorId }]);
    vendedor = (await entrar("VENDEDOR")).c;
    for (const t of ["perfis", "negociacoes", "cotacoes", "planos"]) expect((await antiga.from(t).select("*").limit(1)).data, t).toEqual([]);
    expect((await vendedor.from("perfis").select("id")).data).toEqual([{ id: vendedorId }]);
  });

  it("IP que passa do limite fica bloqueado, e só o servidor mexe no contador", async () => {
    const contar = (c: SupabaseClient, soma = 1) =>
      c.rpc("contar_acesso", { p_chave: chave, p_soma: soma, p_limite: 3, p_janela: "1 minute", p_bloqueio: "3 seconds" });
    const chave = `teste:${randomUUID()}`;
    for (const c of [anonimo, vendedor, admin]) expect((await contar(c)).error?.code).toBe("42501");
    for (let i = 0; i < 3; i++) expect((await contar(servidor)).data).toBe(0);
    expect((await contar(servidor)).data).toBeGreaterThan(0);
    expect((await contar(servidor, 0)).data).toBeGreaterThan(0);
    await new Promise((r) => setTimeout(r, 3500));
    expect((await contar(servidor)).data).toBe(0);
  });

  it("cadastro público está desligado", async () => {
    const { error } = await clientePublico().auth.signUp({ email: "intruso@pantrex.example", password: "Senha-Qualquer-123" });
    expect(error?.code).toBe("signup_disabled");
  });
});
