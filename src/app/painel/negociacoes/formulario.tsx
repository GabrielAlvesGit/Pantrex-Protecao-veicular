"use client";

import { useState } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Botao } from "@/components/ui/botao";
import { Busca, type ItemDaBusca } from "@/components/ui/busca";
import { CampoDinheiro, Entrada, Opcoes, Selecao } from "@/components/ui/campo";
import { useFormulario } from "@/components/ui/formulario";
import { TIPOS_DE_VEICULO, type Negociacao } from "@/domain/negociacao";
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
const nomeDoAno = (nome: string) => nome.replace(/^32000/, "Zero km");

export function FormularioDaNegociacao({ negociacao, marcas }: { negociacao?: Negociacao; marcas: string[] }) {
  const { retorno, erros, enviando, form } = useFormulario(salvar);

  const [tipo, setTipo] = useState<TipoDeVeiculo>(negociacao?.tipo ?? "carro");
  const [modo, setModo] = useState<"fipe" | "mao">(negociacao ? "mao" : "fipe");
  const [marca, setMarca] = useState(negociacao?.marca ?? "");
  const [modelo, setModelo] = useState(negociacao?.modelo ?? "");
  const [ano, setAno] = useState(negociacao?.ano_modelo?.toString() ?? "");
  const [valor, setValor] = useState<number | null>(negociacao?.valor_fipe_centavos ?? null);

  const [marcaFipe, setMarcaFipe] = useState<ItemDaBusca | null>(null);
  const [modeloFipe, setModeloFipe] = useState<ItemDaBusca | null>(null);
  const [anoFipe, setAnoFipe] = useState("");
  const [referencia, setReferencia] = useState("");
  const [fipeFora, setFipeFora] = useState(false);

  const desistirDaFipe = () => {
    setFipeFora(true);
    setModo("mao");
  };
  const raiz = `${CAMINHO_DO_TIPO[tipo]}/brands`;
  const buscando = modo === "fipe";
  const listaMarcas = useListaDaFipe(buscando ? raiz : null, desistirDaFipe);
  const listaModelos = useListaDaFipe(buscando && marcaFipe ? `${raiz}/${marcaFipe.code}/models` : null, desistirDaFipe);
  const listaAnos = useListaDaFipe(
    buscando && marcaFipe && modeloFipe ? `${raiz}/${marcaFipe.code}/models/${modeloFipe.code}/years` : null,
    desistirDaFipe,
  );

  const limparDaquiParaFrente = (de: "marca" | "modelo" | "ano") => {
    if (de === "marca") {
      setMarcaFipe(null);
      setMarca("");
    }
    if (de !== "ano") {
      setModeloFipe(null);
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
    const achado = await buscarNaFipe<ValorDaFipe>(`${raiz}/${marcaFipe.code}/models/${modeloFipe.code}/years/${codigo}`);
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
    <form {...form} className="max-w-3xl space-y-12">
      <input type="hidden" name="id" value={negociacao?.id ?? ""} />

      <section aria-labelledby="titulo-cliente">
        <h2 id="titulo-cliente" className="mb-5 text-2xl font-bold">Cliente</h2>
        <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
          <Entrada rotulo="Nome" name="cliente_nome" defaultValue={negociacao?.cliente_nome} autoComplete="off" erro={erros.cliente_nome} className="sm:col-span-2" />
          <Entrada
            rotulo="Celular com DDD"
            name="cliente_celular"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            placeholder="(11) 91234-5678"
            defaultValue={negociacao ? celularBr(negociacao.cliente_celular) : ""}
            onBlur={(e) => (e.target.value = celularBr(limparCelular(e.target.value)))}
            erro={erros.cliente_celular}
          />
          <Entrada rotulo="E-mail" opcional name="cliente_email" type="email" autoComplete="off" defaultValue={negociacao?.cliente_email ?? ""} erro={erros.cliente_email} />
        </div>
      </section>

      <section aria-labelledby="titulo-veiculo">
        <h2 id="titulo-veiculo" className="mb-5 text-2xl font-bold">Veículo</h2>
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
            <Opcoes
              rotulo="Tipo"
              nome="tipo"
              valor={tipo}
              opcoes={TIPOS}
              aoMudar={(novo) => {
                setTipo(novo);
                if (buscando) limparDaquiParaFrente("marca");
              }}
            />
            {buscando ? (
              <Botao estilo="discreto" onClick={() => setModo("mao")}>Digitar à mão</Botao>
            ) : (
              <Botao
                estilo="discreto"
                onClick={() => {
                  setFipeFora(false);
                  setModo("fipe");
                  limparDaquiParaFrente("marca");
                }}
              >
                Buscar na tabela FIPE
              </Botao>
            )}
          </div>

          {fipeFora && (
            <Aviso tom="atencao" titulo="A tabela FIPE não respondeu">
              Digite o que falta à mão. O que você já escolheu continua aqui.
            </Aviso>
          )}

          {buscando ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <Busca
                rotulo="Marca"
                dica="Digite para achar"
                itens={listaMarcas.itens}
                carregando={listaMarcas.carregando}
                escolhido={marcaFipe}
                aoEscolher={(m) => {
                  limparDaquiParaFrente("marca");
                  setMarcaFipe(m);
                  setMarca(m.name);
                }}
                erro={marca ? undefined : erros.marca}
              />
              <Selecao
                rotulo="Ano"
                className="order-last sm:order-none"
                value={anoFipe}
                disabled={!modeloFipe}
                onChange={(e) => escolherAno(e.target.value)}
                erro={valor === null && modeloFipe && (erros.valor_fipe_centavos || erros.marca) ? "Escolha o ano para trazer o valor." : undefined}
              >
                <option value="">{listaAnos.carregando ? "Buscando…" : modeloFipe ? "Escolha o ano" : "Escolha o modelo antes"}</option>
                {listaAnos.itens.map((a) => (
                  <option key={a.code} value={a.code}>{nomeDoAno(a.name)}</option>
                ))}
              </Selecao>
              <div className="sm:col-span-2">
                <Busca
                  rotulo="Modelo"
                  dica={marcaFipe ? "Digite parte do nome, como onix 1.0" : "Escolha a marca antes"}
                  itens={listaModelos.itens}
                  carregando={listaModelos.carregando}
                  disabled={!marcaFipe}
                  escolhido={modeloFipe}
                  aoEscolher={(m) => {
                    limparDaquiParaFrente("modelo");
                    setModeloFipe(m);
                    setModelo(m.name);
                  }}
                  erro={modelo || !marcaFipe ? undefined : erros.modelo}
                />
              </div>
              <div aria-live="polite" className="order-last sm:col-span-2">
                {anoFipe && valor === null && <p className="text-grafite">Buscando o valor…</p>}
                {valor !== null && (
                  <p className="rounded-cartao bg-areia px-5 py-4">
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
              <Entrada rotulo="Marca" name="marca" list="marcas" autoComplete="off" value={marca} onChange={(e) => setMarca(e.target.value)} ajuda="Como na tabela FIPE: GM - Chevrolet, VW - VolksWagen." erro={erros.marca} />
              <datalist id="marcas">{marcas.map((m) => <option key={m} value={m} />)}</datalist>
              <Entrada
                rotulo="Ano do modelo"
                opcional
                name="ano_modelo"
                inputMode="numeric"
                maxLength={4}
                value={ano}
                onChange={(e) => setAno(e.target.value.replace(/\D/g, ""))}
                ajuda="Algumas marcas só têm cobertura a partir de certo ano."
                erro={erros.ano_modelo}
              />
              <Entrada rotulo="Modelo" name="modelo" autoComplete="off" value={modelo} onChange={(e) => setModelo(e.target.value)} placeholder="ONIX HATCH 1.0 12V Flex 5p Mec." erro={erros.modelo} className="sm:col-span-2" />
              <CampoDinheiro rotulo="Valor FIPE" name="valor_fipe_centavos" centavos={valor} aoMudar={setValor} erro={erros.valor_fipe_centavos} />
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Selecao rotulo="Estado onde circula" name="uf" defaultValue={negociacao?.uf ?? ""} ajuda="É ele que define a tabela de preços." erro={erros.uf}>
              <option value="">Escolha o estado</option>
              {Object.entries(ESTADOS)
                .sort((a, b) => a[1].localeCompare(b[1]))
                .map(([sigla, nome]) => <option key={sigla} value={sigla}>{nome}</option>)}
            </Selecao>
            <Entrada
              rotulo="Placa"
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
      </section>

      {retorno.erro && <Aviso tom="perigo">{retorno.erro}</Aviso>}
      <div className="flex flex-wrap gap-3 border-t border-linha pt-6">
        <Botao type="submit" ocupado={enviando}>Salvar e ver os preços</Botao>
        <Botao type="submit" name="depois" value="1" estilo="secundario" disabled={enviando}>
          {negociacao ? "Só salvar" : "Salvar e cotar depois"}
        </Botao>
      </div>
    </form>
  );
}
