"use client";

import { useState } from "react";
import { AreaDeTexto, CampoDinheiro, Entrada, Selecao } from "@/components/ui/campo";
import type { Adicional, Base, Regional, Servico } from "@/domain/tipos";
import { celularBr, ESTADOS, limparCelular, reais } from "@/lib/formato";
import { salvar, salvarUsuario } from "./acoes";
import { Marcar, Moldura } from "./moldura";

const ESTADOS_EM_ORDEM = Object.entries(ESTADOS).sort((a, b) => a[1].localeCompare(b[1]));
const Id = ({ valor }: { valor?: string }) => <input type="hidden" name="id" value={valor ?? ""} />;

export function FormularioDaRegional({ regional, regionais }: { regional?: Regional; regionais: Regional[] }) {
  const dona = (uf: string) => regionais.find((r) => r.id !== regional?.id && r.ufs.includes(uf));
  return (
    <Moldura
      acao={salvar.bind(null, "regionais")}
      voltar="/painel/config/regionais"
      exclusao={regional && {
        cadastro: "regionais", id: regional.id, nome: regional.nome,
        consequencia: "Os estados dela ficam sem regional, e os veículos que circulam lá não poderão ser cotados. As cotações já geradas não mudam.",
      }}
    >
      {(erros) => (
        <>
          <Id valor={regional?.id} />
          <Entrada rotulo="Nome" name="nome" defaultValue={regional?.nome} erro={erros.nome} className="max-w-md" />
          <Marcar
            rotulo="Estados"
            name="ufs"
            ajuda="Cada estado fica em uma regional só. Marcar aqui tira da outra."
            inicial={regional?.ufs ?? []}
            erro={erros.ufs}
            opcoes={ESTADOS_EM_ORDEM.map(([valor, nome]) => ({ valor, nome, detalhe: dona(valor) && `(hoje em ${dona(valor)?.nome})` }))}
          />
        </>
      )}
    </Moldura>
  );
}

export function FormularioDaBase({ base, regionais }: { base?: Base; regionais: Regional[] }) {
  return (
    <Moldura
      acao={salvar.bind(null, "bases")}
      voltar="/painel/config/bases"
      exclusao={base && {
        cadastro: "bases", id: base.id, nome: base.nome,
        consequencia: "Ninguém mais poderá cotar por ela. As cotações já geradas não mudam.",
      }}
    >
      {(erros) => (
        <>
          <Id valor={base?.id} />
          <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
            <Entrada rotulo="Nome" name="nome" defaultValue={base?.nome} erro={erros.nome} />
            <Selecao rotulo="Equipe" name="publico" defaultValue={base?.publico ?? "interno"} erro={erros.publico}>
              <option value="interno">Interna</option>
              <option value="externo">Externa</option>
            </Selecao>
          </div>
          <Marcar
            rotulo="Regionais que a base atende"
            name="regionais"
            ajuda="O vendedor só cota veículos que circulam nos estados dessas regionais."
            inicial={base?.regionais ?? []}
            erro={erros.regionais}
            opcoes={regionais.map((r) => ({ valor: r.id, nome: r.nome, detalhe: r.ufs.join(", ") }))}
            colunas=""
          />
        </>
      )}
    </Moldura>
  );
}

export function FormularioDoServico({ servico, planos }: { servico?: Servico; planos: string[] }) {
  return (
    <Moldura
      acao={salvar.bind(null, "servicos")}
      voltar="/painel/config/servicos"
      exclusao={servico && { cadastro: "servicos", id: servico.id, nome: servico.nome, consequencia: "Ele deixa de existir na lista de serviços dos planos." }}
    >
      {(erros) => (
        <>
          <Id valor={servico?.id} />
          <Entrada rotulo="Nome" name="nome" defaultValue={servico?.nome} erro={erros.nome} ajuda="Aparece assim na cotação e na proposta." className="max-w-2xl" />
          <Selecao rotulo="Tipo" name="tipo" defaultValue={servico?.tipo ?? "beneficio"} erro={erros.tipo} className="max-w-xs">
            <option value="beneficio">Benefício</option>
            <option value="assistencia">Assistência</option>
          </Selecao>
          <AreaDeTexto rotulo="Descrição" opcional name="descricao" defaultValue={servico?.descricao ?? ""} erro={erros.descricao} ajuda="Só para a equipe. O cliente não vê." className="max-w-2xl" />
          {planos.length > 0 && <p className="text-grafite">Incluído em: {planos.join(", ")}.</p>}
        </>
      )}
    </Moldura>
  );
}

export function FormularioDoAdicional({ adicional, outros, oferecidoEm }: { adicional?: Adicional; outros: Adicional[]; oferecidoEm: { plano: string; preco: number }[] }) {
  const [preco, setPreco] = useState(adicional?.preco_centavos ?? null);
  const diferentes = oferecidoEm.filter((o) => o.preco !== preco);
  return (
    <Moldura
      acao={salvar.bind(null, "adicionais")}
      voltar="/painel/config/adicionais"
      exclusao={adicional && { cadastro: "adicionais", id: adicional.id, nome: adicional.nome, consequencia: "Ele deixa de aparecer na cotação. As cotações já geradas não mudam." }}
    >
      {(erros) => (
        <>
          <Id valor={adicional?.id} />
          <div className="grid max-w-2xl gap-5 sm:grid-cols-[1fr_12rem]">
            <Entrada rotulo="Nome" name="nome" defaultValue={adicional?.nome} erro={erros.nome} />
            <CampoDinheiro rotulo="Preço por mês" name="preco_centavos" centavos={preco} aoMudar={setPreco} erro={erros.preco_centavos} />
          </div>
          {preco !== null && diferentes.length > 0 && (
            <label className="flex max-w-2xl cursor-pointer items-start gap-3 rounded-cartao bg-ceu-claro px-5 py-4">
              <input type="checkbox" name="aplicar" value="sim" defaultChecked className="mt-0.5 size-5 shrink-0 accent-indigo-forte" />
              <span>
                <strong>Cobrar {reais(preco)} também nos planos que já oferecem este adicional</strong>
                <span className="block text-sm">
                  Hoje eles cobram {[...new Set(diferentes.map((d) => reais(d.preco)))].join(" ou ")}. Sem marcar, o preço novo só vale para planos em que
                  você incluir o adicional daqui para a frente.
                </span>
              </span>
            </label>
          )}
          {outros.length > 0 && (
            <Marcar
              rotulo="Não pode ir junto com"
              name="conflita_com"
              ajuda="Na cotação, marcar um desmarca o outro."
              inicial={adicional?.conflita_com ?? []}
              opcoes={outros.map((a) => ({ valor: a.id, nome: a.nome }))}
              colunas="sm:grid-cols-2"
            />
          )}
        </>
      )}
    </Moldura>
  );
}

interface Usuario {
  id: string;
  nome: string;
  email: string;
  whatsapp: string;
  papel: string;
  base_id: string;
  ativo: boolean;
}

export function FormularioDoUsuario({ usuario, bases, souEu }: { usuario?: Usuario; bases: Base[]; souEu: boolean }) {
  return (
    <Moldura acao={salvarUsuario} voltar="/painel/config/usuarios">
      {(erros) => (
        <>
          <Id valor={usuario?.id} />
          <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
            <Entrada rotulo="Nome" name="nome" autoComplete="off" defaultValue={usuario?.nome} erro={erros.nome} ajuda="Assina a proposta." />
            <Entrada
              rotulo="WhatsApp com DDD"
              name="whatsapp"
              type="tel"
              autoComplete="off"
              defaultValue={usuario ? celularBr(usuario.whatsapp) : ""}
              onBlur={(e) => (e.target.value = celularBr(limparCelular(e.target.value)))}
              erro={erros.whatsapp}
              ajuda="O cliente fala com o vendedor por ele."
            />
            <Entrada rotulo="E-mail" name="email" type="email" autoComplete="off" defaultValue={usuario?.email} erro={erros.email} ajuda="É o login." />
            <Entrada
              rotulo={usuario ? "Nova senha" : "Senha"}
              opcional={Boolean(usuario)}
              name="senha"
              type="password"
              autoComplete="new-password"
              erro={erros.senha}
              ajuda={usuario ? "Deixe em branco para manter a atual." : "Pelo menos 8 caracteres. Passe para a pessoa por um canal seguro."}
            />
            <Selecao rotulo="Perfil" name="papel" defaultValue={usuario?.papel ?? "vendedor"} disabled={souEu} erro={erros.papel} ajuda={souEu ? "Outro administrador pode mudar o seu perfil." : undefined}>
              <option value="vendedor">Vendedor: vê só as próprias negociações</option>
              <option value="admin">Administrador: vê tudo e configura</option>
            </Selecao>
            <Selecao rotulo="Base de vendas" name="base_id" defaultValue={usuario?.base_id ?? ""} erro={erros.base_id} ajuda="Define em quais regionais a pessoa cota.">
              <option value="">Escolha a base</option>
              {bases.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}
            </Selecao>
          </div>
          {usuario && !souEu && (
            <label className="flex min-h-11 max-w-3xl cursor-pointer items-center gap-3">
              <input type="checkbox" name="ativo" value="sim" defaultChecked={usuario.ativo} className="size-5 accent-indigo-forte" />
              Acesso ativo. Desmarcado, a pessoa não entra mais, e as negociações dela continuam guardadas.
            </label>
          )}
        </>
      )}
    </Moldura>
  );
}
