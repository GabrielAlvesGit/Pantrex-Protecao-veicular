"use client";

import { useRef, useState, type ReactNode } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Botao } from "@/components/ui/botao";
import { Busca, Sugestoes, type ItemDaBusca } from "@/components/ui/busca";
import { CampoDinheiro, Entrada, Selecao } from "@/components/ui/campo";
import { useFormulario } from "@/components/ui/formulario";
import { ComIcone, Icone, type NomeDoIcone } from "@/components/ui/icone";
import { TIPOS_DE_VEICULO, type Negociacao } from "@/domain/negociacao";
import { normalizar } from "@/domain/motor/basico";
import type { TipoDeVeiculo } from "@/domain/tipos";
import { celularBr, ESTADOS, limparCelular, limparPlaca, reais, valorParaCampo } from "@/lib/formato";
import { salvar } from "./acoes";
import { buscarNaFipe, CAMINHO_DO_TIPO, useListaDaFipe } from "./use-fipe";

interface ValorDaFipe {
  marca: string;
  modelo: string;
  ano_modelo: number;
  valor_centavos: number;
  referencia: string;
}

const TIPOS = Object.entries(TIPOS_DE_VEICULO).map(([valor, nome]) => ({ valor: valor as TipoDeVeiculo, nome }));

/** "32000 Gasolina" é como a FIPE escreve zero km */
const acharPeloNome = (itens: ItemDaBusca[], nome: string) =>
  (nome && itens.find((i) => normalizar(i.name) === normalizar(nome))) || null;

const nomeDoAno = (nome: string) => nome.replace(/^32000/, "Zero km");

export function FormularioDaNegociacao({ negociacao, marcas }: { negociacao?: Negociacao; marcas: string[] }) {
  const { erros, enviando, form } = useFormulario(salvar);

  const [nome, setNome] = useState(negociacao?.cliente_nome ?? "");
  const [uf, setUf] = useState(negociacao?.uf ?? "");
  const [tipo, setTipo] = useState<TipoDeVeiculo>(negociacao?.tipo ?? "carro");
  const [modo, setModo] = useState<"fipe" | "mao">("fipe");
  const [marca, setMarca] = useState(negociacao?.marca ?? "");
  const [modelo, setModelo] = useState(negociacao?.modelo ?? "");
  const [ano, setAno] = useState(negociacao?.ano_modelo?.toString() ?? "");
  const [valor, setValor] = useState<number | null>(negociacao?.valor_fipe_centavos ?? null);

  const [marcaEscolhida, setMarcaEscolhida] = useState<ItemDaBusca | null>(null);
  const [modeloEscolhido, setModeloEscolhido] = useState<ItemDaBusca | null>(null);
  const [anoFipe, setAnoFipe] = useState("");
  const [referencia, setReferencia] = useState("");
  const [fipeFora, setFipeFora] = useState(false);
  const consulta = useRef(0);

  const desistirDaFipe = () => {
    setFipeFora(true);
    setModo("mao");
  };
  const raiz = `${CAMINHO_DO_TIPO[tipo]}/brands`;
  const listaMarcas = useListaDaFipe(modo === "fipe" ? raiz : null, desistirDaFipe);
  // Ao corrigir uma negociação, a marca e o modelo salvos são achados na FIPE pelo nome
  const marcaFipe = marcaEscolhida ?? acharPeloNome(listaMarcas.itens, marca);
  // Marca que a FIPE não tem foi digitada à mão, e continua assim
  const buscando = modo === "fipe" && !(marca && !marcaFipe && listaMarcas.itens.length > 0);
  const listaModelos = useListaDaFipe(buscando && marcaFipe ? `${raiz}/${marcaFipe.code}/models` : null, desistirDaFipe);
  const modeloFipe = modeloEscolhido ?? acharPeloNome(listaModelos.itens, modelo);
  const listaAnos = useListaDaFipe(
    buscando && marcaFipe && modeloFipe ? `${raiz}/${marcaFipe.code}/models/${modeloFipe.code}/years` : null,
    desistirDaFipe,
  );

  const limparDaquiParaFrente = (de: "marca" | "modelo" | "ano") => {
    consulta.current++;
    if (de === "marca") {
      setMarcaEscolhida(null);
      setMarca("");
    }
    if (de !== "ano") {
      setModeloEscolhido(null);
      setModelo("");
    }
    setAnoFipe("");
    setReferencia("");
    setAno("");
    setValor(null);
  };

  const escolherAno = async (codigo: string) => {
    limparDaquiParaFrente("ano");
    setAnoFipe(codigo);
    if (!codigo || !marcaFipe || !modeloFipe) return;
    const minha = consulta.current;
    const achado = await buscarNaFipe<ValorDaFipe>(`${raiz}/${marcaFipe.code}/models/${modeloFipe.code}/years/${codigo}`);
    if (minha !== consulta.current) return; // Trocou o veículo enquanto o valor vinha
    if (!achado) {
      // O código é "2020-5": o ano e o combustível. 32000 é zero km, sem ano
      const escolhido = codigo.split("-")[0]!;
      if (escolhido !== "32000") setAno(escolhido);
      return desistirDaFipe();
    }
    setMarca(achado.marca);
    setModelo(achado.modelo);
    setAno(String(achado.ano_modelo));
    setValor(achado.valor_centavos);
    setReferencia(achado.referencia);
  };

  return (
    <form {...form} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <input type="hidden" name="id" value={negociacao?.id ?? ""} />

      <div className="min-w-0 space-y-6">
        <Bloco alvo="cliente" titulo="Cliente" icone="cliente">
          <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
            <Entrada rotulo="Nome" icone="cliente" name="cliente_nome" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="off" erro={erros.cliente_nome} className="sm:col-span-2" />
            <Entrada
              rotulo="Celular com DDD"
                icone="telefone"
              name="cliente_celular"
              type="tel"
              inputMode="tel"
              autoComplete="off"
              placeholder="(11) 91234-5678"
              defaultValue={negociacao ? celularBr(negociacao.cliente_celular) : ""}
              onBlur={(e) => (e.target.value = celularBr(limparCelular(e.target.value)))}
              erro={erros.cliente_celular}
            />
            <Entrada rotulo="E-mail" icone="email" opcional name="cliente_email" type="email" autoComplete="off" defaultValue={negociacao?.cliente_email ?? ""} erro={erros.cliente_email} />
          </div>
        </Bloco>

        <Bloco
          alvo="veiculo"
          titulo="Veículo"
          icone={tipo}
          acao={
            buscando ? (
              <Botao estilo="discreto" icone="editar" onClick={() => setModo("mao")}>Digitar à mão</Botao>
            ) : (
              <Botao
                estilo="discreto"
                icone="busca"
                onClick={() => {
                  setFipeFora(false);
                  setModo("fipe");
                  limparDaquiParaFrente("marca");
                }}
              >
                Buscar na tabela FIPE
              </Botao>
            )
          }
        >
          <div className="space-y-6">
            <fieldset>
              <legend className="sr-only">Tipo</legend>
              <div className="grid grid-cols-3 gap-3">
                {TIPOS.map((t) => (
                  <label
                    key={t.valor}
                    className="suave flex cursor-pointer flex-col items-center gap-1 rounded-cartao border-2 border-linha px-2 py-4 font-semibold text-grafite hover:border-ceu has-checked:border-indigo-forte has-checked:bg-ceu-claro has-checked:text-indigo-fundo has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sol"
                  >
                    <input
                      type="radio"
                      name="tipo"
                      value={t.valor}
                      checked={t.valor === tipo}
                      onChange={() => {
                        setTipo(t.valor);
                        if (buscando) limparDaquiParaFrente("marca");
                        else setModo("mao");
                      }}
                      className="sr-only"
                    />
                    <Icone nome={t.valor} className="size-10" />
                    {t.nome}
                  </label>
                ))}
              </div>
            </fieldset>

            {fipeFora && (
              <Aviso tom="atencao" titulo="A tabela FIPE não respondeu">
                Digite o que falta à mão. O que você já escolheu continua aqui.
              </Aviso>
            )}

            {buscando ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <Busca
                  rotulo="Marca"
                  icone="escudo"
                  dica="Digite para achar"
                  itens={listaMarcas.itens}
                  carregando={listaMarcas.carregando}
                  escolhido={marcaFipe ?? (marca ? { code: "", name: marca } : null)}
                  aoEscolher={(m) => {
                    limparDaquiParaFrente("marca");
                    setMarcaEscolhida(m);
                    setMarca(m.name);
                  }}
                  erro={marca ? undefined : erros.marca}
                />
                <Selecao
                  rotulo="Ano"
                  icone="calendario"
                  className="order-last sm:order-none"
                  value={anoFipe}
                  disabled={!modeloFipe}
                  onChange={(e) => escolherAno(e.target.value)}
                  erro={valor === null && modeloFipe && (erros.valor_fipe_centavos || erros.marca) ? "Escolha o ano para trazer o valor." : undefined}
                >
                  <option value="">{ano && !anoFipe ? ano : listaAnos.carregando ? "Buscando…" : modeloFipe ? "Escolha o ano" : "Escolha o modelo antes"}</option>
                  {listaAnos.itens.map((a) => (
                    <option key={a.code} value={a.code}>{nomeDoAno(a.name)}</option>
                  ))}
                </Selecao>
                <div className="sm:col-span-2">
                  <Busca
                    rotulo="Modelo"
                    icone={tipo}
                    dica={marcaFipe ? "Digite parte do nome, como onix 1.0" : "Escolha a marca antes"}
                    itens={listaModelos.itens}
                    carregando={listaModelos.carregando}
                    disabled={!marcaFipe}
                    escolhido={modeloFipe ?? (modelo ? { code: "", name: modelo } : null)}
                    aoEscolher={(m) => {
                      limparDaquiParaFrente("modelo");
                      setModeloEscolhido(m);
                      setModelo(m.name);
                    }}
                    erro={modelo || !marcaFipe ? undefined : erros.modelo}
                  />
                </div>
                <div aria-live="polite" className="order-last sm:col-span-2">
                  {anoFipe && valor === null && <p className="text-grafite">Buscando o valor…</p>}
                  {valor !== null && (
                    <p className="rounded-cartao bg-ceu-claro px-5 py-4">
                      Valor FIPE <strong className="dinheiro ml-1 text-xl">{reais(valor)}</strong>
                      {referencia && <span className="block text-sm text-grafite">Referência: {referencia}</span>}
                    </p>
                  )}
                </div>
                <input type="hidden" name="marca" value={marca} />
                <input type="hidden" name="modelo" value={modelo} />
                <input type="hidden" name="ano_modelo" value={ano} />
                <input type="hidden" name="valor_fipe_centavos" value={valor === null ? "" : valorParaCampo(valor)} />
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                <Sugestoes rotulo="Marca" icone="escudo" name="marca" opcoes={marcas} valor={marca} aoMudar={(m) => { setModo("mao"); setMarca(m); }} dica="Escolha ou digite" ajuda="Como na tabela FIPE: GM - Chevrolet, VW - VolksWagen." erro={erros.marca} />
                <Entrada
                  rotulo="Ano do modelo"
                  icone="calendario"
                  opcional
                  name="ano_modelo"
                  inputMode="numeric"
                  maxLength={4}
                  value={ano}
                  onChange={(e) => setAno(e.target.value.replace(/\D/g, ""))}
                  ajuda="Algumas marcas só têm cobertura a partir de certo ano."
                  erro={erros.ano_modelo}
                />
                <Entrada rotulo="Modelo" icone={tipo} name="modelo" autoComplete="off" value={modelo} onChange={(e) => setModelo(e.target.value)} placeholder="ONIX HATCH 1.0 12V Flex 5p Mec." erro={erros.modelo} className="sm:col-span-2" />
                <CampoDinheiro rotulo="Valor FIPE" icone="valor" name="valor_fipe_centavos" centavos={valor} aoMudar={setValor} erro={erros.valor_fipe_centavos} />
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <Selecao rotulo="Estado onde circula" icone="regionais" name="uf" value={uf} onChange={(e) => setUf(e.target.value)} ajuda="É ele que define a tabela de preços." erro={erros.uf}>
                <option value="">Escolha o estado</option>
                {Object.entries(ESTADOS)
                  .sort((a, b) => a[1].localeCompare(b[1]))
                  .map(([sigla, nome]) => <option key={sigla} value={sigla}>{nome}</option>)}
              </Selecao>
              <Entrada
                rotulo="Placa"
                icone="placa"
                opcional
                name="placa"
                autoComplete="off"
                autoCapitalize="characters"
                maxLength={8}
                placeholder="ABC1D23"
                defaultValue={negociacao?.placa ?? ""}
                onBlur={(e) => (e.target.value = limparPlaca(e.target.value))}
                erro={erros.placa}
              />
            </div>
          </div>
        </Bloco>
      </div>

      <aside data-tutorial="salvar" aria-label="Resumo" className="overflow-clip rounded-cartao border border-linha bg-papel xl:sticky xl:top-8">
        <div className="amanhecer-faixa grid h-36 place-items-center text-white">
          <Icone nome={tipo} className="size-24 [&_path]:stroke-[1.1]" />
        </div>
        <div className="p-6">
          <p className="font-titulo text-xl leading-snug font-bold wrap-anywhere">{nome.trim() || "Nome do cliente"}</p>
          <p className="mt-1 text-grafite wrap-anywhere">{modelo ? `${marca} ${modelo}` : marca || "Escolha o veículo"}</p>
          <dl className="mt-4 divide-y divide-linha border-y border-linha">
            {([
              { icone: "calendario", rotulo: "Ano", escrito: ano },
              { icone: "valor", rotulo: "Valor FIPE", escrito: valor === null ? "" : reais(valor) },
              { icone: "regionais", rotulo: "Circula em", escrito: ESTADOS[uf] },
            ] as const).map(({ icone, rotulo, escrito }) => (
              <div key={rotulo} className="flex justify-between gap-4 py-2.5">
                <dt className="text-grafite"><ComIcone nome={icone}>{rotulo}</ComIcone></dt>
                <dd className={`dinheiro text-right ${escrito ? "font-semibold" : "text-grafite"}`}>{escrito || "A preencher"}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 grid gap-3">
            <Botao type="submit" estilo="destaque" icone="seguir" ocupado={enviando}>Salvar e ver os preços</Botao>
            <Botao type="submit" name="depois" value="1" estilo="secundario" disabled={enviando}>
              {negociacao ? "Só salvar" : "Salvar e cotar depois"}
            </Botao>
          </div>
        </div>
      </aside>
    </form>
  );
}

function Bloco({ alvo, titulo, icone, acao, children }: { alvo: string; titulo: string; icone: NomeDoIcone; acao?: ReactNode; children: ReactNode }) {
  return (
    <section data-tutorial={alvo} aria-label={titulo} className="rounded-cartao border border-linha bg-papel p-5 md:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="flex items-center gap-3 text-2xl font-bold">
          <span className="grid size-10 place-items-center rounded-full bg-ceu-claro text-indigo-forte"><Icone nome={icone} /></span>
          {titulo}
        </h2>
        {acao}
      </div>
      {children}
    </section>
  );
}
