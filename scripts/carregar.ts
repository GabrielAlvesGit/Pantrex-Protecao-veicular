/**
 * Carrega o data/dados.json no banco. Pode rodar de novo: devolve preços, planos e
 * composição aos valores do arquivo e não toca em usuários, negociações nem cotações.
 */
import { readFileSync } from "node:fs";
import { normalizar } from "../src/domain/motor/basico.ts";
import type { Configuracao, MarcaDaLista } from "../src/domain/tipos.ts";
import { carregarAmbiente, clienteDoServidor } from "./ambiente.ts";

type Arquivo = Configuracao & {
  listas_de_veiculos: Record<string, Record<string, Omit<MarcaDaLista, "lista" | "categoria">[]>>;
};

carregarAmbiente();
const banco = clienteDoServidor();
const dados = JSON.parse(readFileSync(new URL("../data/dados.json", import.meta.url), "utf8")) as Arquivo;

async function certo(nome: string, pedido: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await pedido;
  if (error) throw new Error(`${nome}: ${error.message}`);
}

for (const p of dados.regionais) await certo(`regional ${p.id}`, banco.rpc("salvar_regional", { p }));
for (const p of dados.bases) await certo(`base ${p.id}`, banco.rpc("salvar_base", { p }));
await certo("categorias", banco.from("categorias").upsert(dados.categorias));
const servicos = dados.servicos.map((s) => ({ ...s, descricao: s.descricao ?? null }));
await certo("serviços", banco.from("servicos").upsert(servicos));
// Duas passadas: o conflito aponta para outro adicional, que precisa existir
for (const a of dados.adicionais)
  await certo(`adicional ${a.id}`, banco.rpc("salvar_adicional", { p: { ...a, conflita_com: [] } }));
for (const p of dados.adicionais)
  if (p.conflita_com.length) await certo(`conflitos ${p.id}`, banco.rpc("salvar_adicional", { p }));
for (const p of dados.planos) await certo(`plano ${p.id}`, banco.rpc("salvar_plano", { p }));

const marcas = Object.entries(dados.listas_de_veiculos).flatMap(([lista, categorias]) =>
  Object.entries(categorias).flatMap(([categoria_id, itens]) =>
    itens.map((m) => ({ lista, categoria_id, ...m, marca_normalizada: normalizar(m.marca) })),
  ),
);
for (let i = 0; i < marcas.length; i += 50) {
  const lote = marcas.slice(i, i + 50);
  await certo("veículos", banco.from("veiculo_marcas").upsert(lote, { onConflict: "lista,categoria_id,marca" }));
}
for (const p of dados.tabelas) await certo(`tabela ${p.id}`, banco.rpc("salvar_tabela", { p }));

const { data: lido, error } = await banco.rpc("ler_configuracao");
if (error) throw new Error(error.message);
const gravado = lido as Configuracao;
const { count } = await banco.from("veiculo_marcas").select("*", { count: "exact", head: true });
console.log("Carga concluída:", {
  regionais: gravado.regionais.length,
  bases: gravado.bases.length,
  servicos: gravado.servicos.length,
  adicionais: gravado.adicionais.length,
  planos: gravado.planos.length,
  tabelas: gravado.tabelas.length,
  faixas: gravado.tabelas.flatMap((t) => t.faixas).length,
  marcas: count,
});
