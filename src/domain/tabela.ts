import type { Configuracao, Faixa, TabelaDePrecos } from "./tipos";

export interface Conferencia {
  /** Impedem de salvar */
  erros: string[];
  /** Deixam salvar, mas a pessoa precisa saber */
  avisos: string[];
}

type Textos = { reais: (centavos: number) => string; data: (data: string) => string };

/**
 * Procura o que faria uma cotação sair errada: faixa invertida ou sobreposta, buraco
 * entre faixas e faixa sem preço. Também avisa de vigências que se cruzam (R4).
 */
export function conferirTabela(
  tabela: TabelaDePrecos,
  config: Pick<Configuracao, "categorias" | "tabelas">,
  { reais, data }: Textos,
): Conferencia {
  const erros: string[] = [];
  const avisos: string[] = [];

  if (tabela.vigente_ate && tabela.vigente_ate < tabela.vigente_de) erros.push("O fim da vigência vem antes do começo.");
  if (tabela.faixas.length === 0) erros.push("A tabela precisa de pelo menos uma faixa.");

  for (const { id, nome } of config.categorias) {
    const faixas = tabela.faixas.filter((f) => f.categoria === id).sort((a, b) => a.fipe_de_centavos - b.fipe_de_centavos);
    faixas.forEach((faixa, i) => {
      const trecho = `${nome}, faixa de ${reais(faixa.fipe_de_centavos)} a ${reais(faixa.fipe_ate_centavos)}`;
      if (faixa.fipe_ate_centavos < faixa.fipe_de_centavos) erros.push(`${trecho}: o fim é menor que o começo.`);
      if (Object.keys(faixa.mensalidades).length === 0) avisos.push(`${trecho}: sem mensalidade em nenhum plano, ninguém consegue cotar.`);

      const anterior = faixas[i - 1];
      if (!anterior) return;
      if (faixa.fipe_de_centavos <= anterior.fipe_ate_centavos) erros.push(`${trecho}: começa antes de a faixa anterior terminar.`);
      else if (faixa.fipe_de_centavos > anterior.fipe_ate_centavos + 1)
        avisos.push(`${nome}: de ${reais(anterior.fipe_ate_centavos + 1)} a ${reais(faixa.fipe_de_centavos - 1)} não há preço.`);
    });
  }

  for (const outra of config.tabelas) {
    if (outra.id === tabela.id || outra.regional !== tabela.regional) continue;
    if (outra.vigente_de === tabela.vigente_de) {
      erros.push(`A tabela “${outra.nome}” já começa em ${data(outra.vigente_de)} nessa regional.`);
      continue;
    }
    const cruzam =
      (!outra.vigente_ate || tabela.vigente_de <= outra.vigente_ate) && (!tabela.vigente_ate || outra.vigente_de <= tabela.vigente_ate);
    if (!cruzam) continue;
    const vale = outra.vigente_de > tabela.vigente_de ? "a outra" : "esta";
    avisos.push(`A vigência se cruza com a de “${outra.nome}”. Onde as duas valem, o sistema usa ${vale}, que começa depois.`);
  }
  return { erros, avisos };
}

/** A próxima faixa começa um centavo depois da última, com o resto igual. */
export function proximaFaixa(faixas: Faixa[], categoria: string): Faixa {
  const ultima = faixas.filter((f) => f.categoria === categoria).sort((a, b) => b.fipe_ate_centavos - a.fipe_ate_centavos)[0];
  if (!ultima)
    return {
      categoria,
      fipe_de_centavos: 0,
      fipe_ate_centavos: 10_000_00,
      adesao_centavos: null,
      participacao: { tipo: "fixa", centavos: 0 },
      cobra_rastreador: false,
      mensalidades: {},
    };
  const de = ultima.fipe_ate_centavos + 1;
  return { ...ultima, mensalidades: { ...ultima.mensalidades }, fipe_de_centavos: de, fipe_ate_centavos: de + 10_000_00 - 1 };
}
