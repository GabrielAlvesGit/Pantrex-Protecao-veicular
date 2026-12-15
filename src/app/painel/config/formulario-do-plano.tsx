"use client";

import { useState } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Botao } from "@/components/ui/botao";
import { CampoDinheiro, Entrada, Opcoes, Selecao } from "@/components/ui/campo";
import { TIPOS_DE_VEICULO } from "@/domain/negociacao";
import type { Adicional, Composicao, Plano, Regional, Servico } from "@/domain/tipos";
import { salvar } from "./acoes";
import { Moldura } from "./moldura";

const VAZIA: Composicao = { servicos: [], adicionais: [] };

/** RF21: o que o plano inclui em cada regional e os adicionais que oferece. */
export function FormularioDoPlano({ plano, proximaOrdem, regionais, servicos, adicionais }: {
  plano?: Plano;
  proximaOrdem: number;
  regionais: Regional[];
  servicos: Servico[];
  adicionais: Adicional[];
}) {
  const [descricao, setDescricao] = useState(plano?.descricao ?? "");
  const [tipo, setTipo] = useState(plano?.tipo_veiculo ?? "carro");
  const [ordem, setOrdem] = useState(String(plano?.ordem ?? proximaOrdem));
  const [marcadas, setMarcadas] = useState(plano?.regionais ?? []);
  const [composicao, setComposicao] = useState<Record<string, Composicao>>(plano?.composicao ?? {});
  const [aberta, setAberta] = useState(plano?.regionais[0] ?? "");

  const emOrdem = regionais.filter((r) => marcadas.includes(r.id));
  const regional = emOrdem.find((r) => r.id === aberta) ?? emOrdem[0];
  const atual = (regional && composicao[regional.id]) ?? VAZIA;
  const mudar = (parte: Partial<Composicao>) => regional && setComposicao({ ...composicao, [regional.id]: { ...atual, ...parte } });

  const mover = (i: number, passo: number) => {
    const lista = [...atual.servicos];
    const [item] = lista.splice(i, 1);
    if (item) lista.splice(i + passo, 0, item);
    mudar({ servicos: lista });
  };
  const nomeDoServico = (id: string) => servicos.find((s) => s.id === id)?.nome ?? id;
  const faltam = servicos.filter((s) => !atual.servicos.some((x) => x.servico === s.id));

  return (
    <Moldura
      acao={salvar.bind(null, "planos")}
      voltar="/painel/config/planos"
      exclusao={plano && {
        cadastro: "planos", id: plano.id, nome: plano.nome,
        consequencia: "As mensalidades dele saem de todas as tabelas de preços, e ele deixa de ser oferecido. As cotações já geradas não mudam.",
      }}
    >
      {(erros) => (
        <>
          <input type="hidden" name="id" value={plano?.id ?? ""} />
          <input type="hidden" name="json" value={JSON.stringify({ descricao, tipo_veiculo: tipo, ordem: ordem.trim() ? Number(ordem) : null, regionais: marcadas, composicao })} />

          <div className="grid max-w-4xl gap-5 sm:grid-cols-2">
            <Entrada rotulo="Nome" name="nome" defaultValue={plano?.nome} erro={erros.nome} />
            <Entrada rotulo="Descrição" name="descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} erro={erros.descricao} ajuda="Uma frase curta. Aparece na proposta." />
            <Selecao rotulo="Tipo de veículo" name="tipo_veiculo" value={tipo} onChange={(e) => setTipo(e.target.value)} erro={erros.tipo_veiculo}>
              {Object.entries(TIPOS_DE_VEICULO).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
            </Selecao>
            <Entrada rotulo="Ordem na comparação" name="ordem" inputMode="numeric" value={ordem} onChange={(e) => setOrdem(e.target.value.replace(/\D/g, ""))} erro={erros.ordem} ajuda="O menor número aparece primeiro." />
          </div>

          <fieldset>
            <legend className="font-medium">Regionais em que o plano é vendido</legend>
            {erros.regionais && marcadas.length === 0 && <p role="alert" className="mt-1 text-sm font-medium text-perigo">{erros.regionais}</p>}
            <div className="mt-2 flex flex-wrap gap-x-6">
              {regionais.map((r) => (
                <label key={r.id} className="flex min-h-11 cursor-pointer items-center gap-3 pr-2">
                  <input
                    type="checkbox"
                    checked={marcadas.includes(r.id)}
                    onChange={(e) => {
                      setMarcadas(e.target.checked ? [...marcadas, r.id] : marcadas.filter((x) => x !== r.id));
                      if (e.target.checked) setAberta(r.id);
                    }}
                    className="size-5 accent-indigo-forte"
                  />
                  {r.nome}
                </label>
              ))}
            </div>
          </fieldset>

          {regional && (
            <section aria-label={`Composição em ${regional.nome}`} className="space-y-8 rounded-cartao border border-linha p-5 md:p-7">
              <div className="flex flex-wrap items-end justify-between gap-5">
                <Opcoes rotulo="O que o plano inclui em" nome="regional-aberta" valor={regional.id} opcoes={emOrdem.map((r) => ({ valor: r.id, nome: r.nome }))} aoMudar={setAberta} />
                {emOrdem.length > 1 && (
                  <Selecao
                    rotulo="Copiar tudo de outra regional"
                    value=""
                    onChange={(e) => {
                      const copia = composicao[e.target.value];
                      if (copia) mudar(structuredClone(copia));
                    }}
                    className="w-64"
                  >
                    <option value="">Escolha de qual</option>
                    {emOrdem.filter((r) => r.id !== regional.id).map((r) => <option key={r.id} value={r.id}>{r.nome}</option>)}
                  </Selecao>
                )}
              </div>

              <div>
                <h2 className="font-texto text-lg font-semibold">Serviços, na ordem em que aparecem</h2>
                {atual.servicos.length === 0 && <Aviso tom="atencao" className="mt-3">Nenhum serviço ainda. Adicione o primeiro abaixo.</Aviso>}
                <ol className="mt-3 divide-y divide-linha border-y border-linha empty:hidden">
                  {atual.servicos.map((s, i) => (
                    <li key={s.servico} className="grid items-center gap-x-4 gap-y-2 py-2.5 lg:grid-cols-[minmax(0,1fr)_16rem_auto]">
                      <span>{nomeDoServico(s.servico)}</span>
                      <Entrada
                        rotulo={`Detalhe de ${nomeDoServico(s.servico)}`}
                        rotuloOculto
                        placeholder="Detalhe (opcional)"
                        value={s.detalhe ?? ""}
                        onChange={(e) => mudar({ servicos: atual.servicos.map((x, j) => (j === i ? { ...x, detalhe: e.target.value || null } : x)) })}
                      />
                      <span className="flex gap-1">
                        <BotaoPequeno rotulo={`Subir ${nomeDoServico(s.servico)}`} disabled={i === 0} onClick={() => mover(i, -1)}>Subir</BotaoPequeno>
                        <BotaoPequeno rotulo={`Descer ${nomeDoServico(s.servico)}`} disabled={i === atual.servicos.length - 1} onClick={() => mover(i, 1)}>Descer</BotaoPequeno>
                        <BotaoPequeno rotulo={`Tirar ${nomeDoServico(s.servico)}`} onClick={() => mudar({ servicos: atual.servicos.filter((_, j) => j !== i) })}>Tirar</BotaoPequeno>
                      </span>
                    </li>
                  ))}
                </ol>
                {faltam.length > 0 && (
                  <Selecao
                    rotulo="Adicionar serviço"
                    value=""
                    onChange={(e) => e.target.value && mudar({ servicos: [...atual.servicos, { servico: e.target.value, detalhe: null }] })}
                    className="mt-4 max-w-lg"
                  >
                    <option value="">Escolha o serviço</option>
                    {faltam.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
                  </Selecao>
                )}
              </div>

              <div>
                <h2 className="font-texto text-lg font-semibold">Adicionais oferecidos, e o preço neste plano</h2>
                <ul className="mt-3 max-w-2xl divide-y divide-linha border-y border-linha">
                  {adicionais.map((a) => {
                    const oferecido = atual.adicionais.find((x) => x.adicional === a.id);
                    return (
                      <li key={a.id} className="grid min-h-16 grid-cols-[minmax(0,1fr)_9rem] items-center gap-4 py-2">
                        <label className="flex cursor-pointer items-center gap-3">
                          <input
                            type="checkbox"
                            checked={Boolean(oferecido)}
                            onChange={(e) =>
                              mudar({
                                adicionais: e.target.checked
                                  ? [...atual.adicionais, { adicional: a.id, preco_centavos: a.preco_centavos }]
                                  : atual.adicionais.filter((x) => x.adicional !== a.id),
                              })
                            }
                            className="size-5 shrink-0 accent-indigo-forte"
                          />
                          {a.nome}
                        </label>
                        {oferecido && (
                          <CampoDinheiro
                            key={regional.id}
                            rotulo={`Preço de ${a.nome}`}
                            rotuloOculto
                            centavos={Number.isNaN(oferecido.preco_centavos) ? null : oferecido.preco_centavos}
                            aoMudar={(c) => mudar({ adicionais: atual.adicionais.map((x) => (x.adicional === a.id ? { ...x, preco_centavos: c ?? NaN } : x)) })}
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          )}
          <Aviso>Para o plano aparecer na cotação, ele também precisa de mensalidade nas faixas da tabela de preços da regional.</Aviso>
        </>
      )}
    </Moldura>
  );
}

const BotaoPequeno = ({ rotulo, ...resto }: { rotulo: string; disabled?: boolean; onClick: () => void; children: string }) => (
  <Botao estilo="discreto" aria-label={rotulo} {...resto} />
);
