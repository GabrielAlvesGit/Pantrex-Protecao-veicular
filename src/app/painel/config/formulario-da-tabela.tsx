"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Botao } from "@/components/ui/botao";
import { CampoDinheiro, Entrada, Opcoes, Selecao } from "@/components/ui/campo";
import { conferirTabela, proximaFaixa } from "@/domain/tabela";
import type { Categoria, Faixa, Plano, Regional, TabelaDePrecos } from "@/domain/tipos";
import { dataBr, emJson, reais } from "@/lib/formato";
import { salvar } from "./acoes";
import { Moldura } from "./moldura";

/** A linha guarda um número próprio para o React não misturar os campos ao remover uma faixa. */
type Linha = Faixa & { linha: number };

/** Texto que não é valor vira NaN: assim o servidor recusa, em vez de tratar como "sem preço". */
const ler = (centavos: number | null, texto: string) => centavos ?? (texto.trim() ? NaN : null);
const mostrar = (valor: number | null | undefined) => (valor == null || Number.isNaN(valor) ? null : valor);

/** RF22: vigência, adesão padrão e os valores de cada faixa. */
export function FormularioDaTabela({ tabela, nova, regionais, categorias, planos, outras }: {
  /** A tabela em edição, ou a que serve de molde para a nova */
  tabela: TabelaDePrecos;
  nova: boolean;
  regionais: Regional[];
  categorias: Categoria[];
  planos: Pick<Plano, "id" | "nome" | "tipo_veiculo">[];
  /** Todas as tabelas, sem as faixas */
  outras: TabelaDePrecos[];
}) {
  const router = useRouter();
  const [regional, setRegional] = useState(tabela.regional);
  const [de, setDe] = useState(nova ? "" : tabela.vigente_de);
  const [ate, setAte] = useState(nova ? "" : (tabela.vigente_ate ?? ""));
  const [adesao, setAdesao] = useState<number | null>(tabela.adesao_padrao_centavos);
  const [faixas, setFaixas] = useState<Linha[]>(() => tabela.faixas.map((f, linha) => ({ ...f, linha })));
  const [categoria, setCategoria] = useState(() => {
    // Abre na que tem mais faixas, que é a mais vendida
    const quantas = (c: Categoria) => tabela.faixas.filter((f) => f.categoria === c.id).length;
    return [...categorias].sort((a, b) => quantas(b) - quantas(a))[0]?.id ?? "";
  });

  const mudar = (linha: number, parte: Partial<Faixa>) => setFaixas((atuais) => atuais.map((f) => (f.linha === linha ? { ...f, ...parte } : f)));
  const aberta = categorias.find((c) => c.id === categoria);
  const daCategoria = faixas.filter((f) => f.categoria === categoria).sort((a, b) => a.linha - b.linha);
  // Plano de outro tipo só aparece se já tiver preço aqui, para nenhum valor ficar escondido
  const planosDaqui = planos.filter((p) => p.tipo_veiculo === aberta?.tipo_veiculo || daCategoria.some((f) => p.id in f.mensalidades));

  const conferencia = conferirTabela(
    { ...tabela, id: nova ? "" : tabela.id, regional, vigente_de: de, vigente_ate: ate || null, faixas },
    { categorias, tabelas: de ? outras : [] },
    { reais, data: dataBr },
  );

  return (
    <Moldura
      acao={salvar.bind(null, "tabelas")}
      voltar="/painel/config/tabelas"
      impedido={conferencia.erros.length > 0}
      exclusao={nova ? undefined : {
        cadastro: "tabelas", id: tabela.id, nome: tabela.nome,
        consequencia: "Se nenhuma outra tabela valer para a regional, ela fica sem preço. As cotações já geradas não mudam.",
      }}
    >
      {(erros) => (
        <>
          <input type="hidden" name="id" value={nova ? "" : tabela.id} />
          <input type="hidden" name="origem" value={tabela.id} />
          <input
            type="hidden"
            name="json"
            value={emJson({
              regional, vigente_de: de, vigente_ate: ate || null, adesao_padrao_centavos: adesao,
              faixas: faixas.map((f) => ({ ...f, linha: undefined })),
            })}
          />

          <div className="grid max-w-4xl gap-5 sm:grid-cols-2">
            {nova && (
              <Selecao
                rotulo="Começar com os valores de"
                value={tabela.id}
                onChange={(e) => router.replace(`/painel/config/tabelas/nova?de=${e.target.value}`)}
                ajuda="A lista de veículos cobertos também vem dela."
                className="sm:col-span-2"
              >
                {outras.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </Selecao>
            )}
            <Entrada rotulo="Nome" name="nome" defaultValue={nova ? "" : tabela.nome} erro={erros.nome} placeholder="Tabela de janeiro, Sudeste" />
            <Selecao rotulo="Regional" name="regional" value={regional} disabled={!nova} onChange={(e) => setRegional(e.target.value)} erro={erros.regional}>
              {regionais.map((r) => <option key={r.id} value={r.id}>{r.nome}</option>)}
            </Selecao>
            <Entrada rotulo="Vale a partir de" name="vigente_de" type="date" value={de} onChange={(e) => setDe(e.target.value)} erro={erros.vigente_de} />
            <Entrada rotulo="Vale até" opcional name="vigente_ate" type="date" value={ate} onChange={(e) => setAte(e.target.value)} erro={erros.vigente_ate} ajuda="Em branco, vale até a próxima tabela começar." />
            <CampoDinheiro rotulo="Adesão padrão" name="adesao_padrao_centavos" centavos={adesao} aoMudar={setAdesao} erro={erros.adesao_padrao_centavos} ajuda="Vale para as faixas sem adesão própria." />
          </div>

          <section aria-labelledby="titulo-faixas">
            <h2 id="titulo-faixas" className="text-2xl font-bold">Faixas de valor FIPE</h2>
            <p className="mt-1 mb-5 max-w-2xl text-grafite">
              Plano em branco não é oferecido na faixa. Adesão em branco usa a padrão.
            </p>
            <Opcoes
              rotulo="Categoria"
              nome="categoria-aberta"
              valor={categoria}
              opcoes={categorias.map((c) => ({ valor: c.id, nome: `${c.nome} (${faixas.filter((f) => f.categoria === c.id).length})` }))}
              aoMudar={setCategoria}
            />

            {daCategoria.length === 0 ? (
              <p className="mt-5 rounded-cartao border border-dashed border-[#b9bac1] px-6 py-8 text-grafite">
                Sem faixas: veículos dessa categoria saem como “fora da tabela”.
              </p>
            ) : (
              <div className="relative mt-5 overflow-x-auto rounded-cartao border border-linha" tabIndex={0} role="region" aria-label={`Faixas de ${aberta?.nome}`}>
                <table className="w-full text-left">
                  <thead className="bg-ceu-claro text-sm">
                    <tr className="*:px-1.5 *:py-3 *:font-semibold *:whitespace-nowrap">
                      <th scope="col">FIPE de</th>
                      <th scope="col">FIPE até</th>
                      {planosDaqui.map((p) => <th key={p.id} scope="col">{p.nome}, por mês</th>)}
                      <th scope="col">Participação</th>
                      <th scope="col">Adesão</th>
                      <th scope="col">Rastreador</th>
                      <th scope="col"><span className="sr-only">Remover</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-linha">
                    {daCategoria.map((f, i) => {
                      const qual = `faixa ${i + 1}`;
                      return (
                        <tr key={f.linha} className="align-top *:px-1.5 *:py-2.5">
                          <td>
                            <CampoDinheiro className="w-36" rotuloOculto rotulo={`Começo da ${qual}`} centavos={mostrar(f.fipe_de_centavos)} aoMudar={(c) => mudar(f.linha, { fipe_de_centavos: c ?? NaN })} />
                          </td>
                          <td>
                            <CampoDinheiro className="w-36" rotuloOculto rotulo={`Fim da ${qual}`} centavos={mostrar(f.fipe_ate_centavos)} aoMudar={(c) => mudar(f.linha, { fipe_ate_centavos: c ?? NaN })} />
                          </td>
                          {planosDaqui.map((p) => (
                            <td key={p.id}>
                              <CampoDinheiro
                                className="w-30"
                                rotuloOculto
                                rotulo={`Mensalidade do ${p.nome} na ${qual}`}
                                centavos={mostrar(f.mensalidades[p.id])}
                                aoMudar={(c, texto) => {
                                  const valor = ler(c, texto);
                                  const resto = Object.fromEntries(Object.entries(f.mensalidades).filter(([id]) => id !== p.id));
                                  mudar(f.linha, { mensalidades: valor === null ? resto : { ...resto, [p.id]: valor } });
                                }}
                              />
                            </td>
                          ))}
                          <td>
                            <Participacao valor={f.participacao} qual={qual} aoMudar={(participacao) => mudar(f.linha, { participacao })} />
                          </td>
                          <td>
                            <CampoDinheiro className="w-30" rotuloOculto rotulo={`Adesão da ${qual}`} centavos={mostrar(f.adesao_centavos)} aoMudar={(c, texto) => mudar(f.linha, { adesao_centavos: ler(c, texto) })} />
                          </td>
                          <td className="text-center">
                            <input type="checkbox" aria-label={`Exige rastreador na ${qual}`} checked={f.cobra_rastreador} onChange={(e) => mudar(f.linha, { cobra_rastreador: e.target.checked })} className="mt-3 size-5 accent-indigo-forte" />
                          </td>
                          <td>
                            <Botao estilo="discreto" aria-label={`Remover a ${qual}`} onClick={() => setFaixas(faixas.filter((x) => x.linha !== f.linha))}>Remover</Botao>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <Botao
              estilo="secundario"
              className="mt-4"
              onClick={() => setFaixas([...faixas, { ...proximaFaixa(faixas, categoria), linha: Math.max(-1, ...faixas.map((f) => f.linha)) + 1 }])}
            >
              Adicionar faixa
            </Botao>
          </section>

          {conferencia.erros.length > 0 && <Lista tom="perigo" titulo="Corrija antes de salvar" itens={conferencia.erros} />}
          {conferencia.avisos.length > 0 && <Lista tom="atencao" titulo="Confira se é isso mesmo" itens={conferencia.avisos} />}
        </>
      )}
    </Moldura>
  );
}

function Lista({ tom, titulo, itens }: { tom: "perigo" | "atencao"; titulo: string; itens: string[] }) {
  return (
    <Aviso tom={tom} titulo={titulo}>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {itens.slice(0, 8).map((i) => <li key={i}>{i}</li>)}
        {itens.length > 8 && <li>E mais {itens.length - 8}.</li>}
      </ul>
    </Aviso>
  );
}

function Participacao({ valor, qual, aoMudar }: { valor: Faixa["participacao"]; qual: string; aoMudar: (v: Faixa["participacao"]) => void }) {
  const [texto, setTexto] = useState(valor.tipo === "percentual" ? (valor.bps / 100).toLocaleString("pt-BR") : "");
  return (
    <div className="flex gap-2">
      <Selecao
        rotuloOculto
        rotulo={`Tipo de participação da ${qual}`}
        className="w-18"
        value={valor.tipo}
        onChange={(e) => {
          setTexto("");
          aoMudar(e.target.value === "fixa" ? { tipo: "fixa", centavos: NaN } : { tipo: "percentual", bps: NaN });
        }}
      >
        <option value="fixa">R$</option>
        <option value="percentual">%</option>
      </Selecao>
      {valor.tipo === "fixa" ? (
        <CampoDinheiro className="w-30" rotuloOculto rotulo={`Participação da ${qual}, em reais`} centavos={mostrar(valor.centavos)} aoMudar={(c) => aoMudar({ tipo: "fixa", centavos: c ?? NaN })} />
      ) : (
        <Entrada
          className="w-30"
          rotuloOculto
          rotulo={`Participação da ${qual}, em % da FIPE`}
          inputMode="decimal"
          value={texto}
          erro={texto && Number.isNaN(valor.bps) ? "De 0 a 100." : undefined}
          onChange={(e) => {
            setTexto(e.target.value);
            const lido = /^\d{1,3}([.,]\d{1,2})?$/.test(e.target.value.trim()) ? Math.round(Number(e.target.value.trim().replace(",", ".")) * 100) : NaN;
            aoMudar({ tipo: "percentual", bps: lido <= 10_000 ? lido : NaN });
          }}
        />
      )}
    </div>
  );
}
