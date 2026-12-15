import type { ResultadoDaCotacao } from "../tipos";

/** Reduz o resultado aos campos que os casos de conferência comparam. */
export function paraConferencia(r: ResultadoDaCotacao): unknown {
  if (r.status !== "ok") return r;
  return {
    ...r,
    planos: r.planos.map((p) => ({
      plano: p.plano,
      selecionado: p.selecionado,
      qtd_servicos: p.servicos.length,
      adicionais_marcados: p.adicionais.filter((a) => a.marcado).map((a) => a.id),
      mensalidade_original_centavos: p.mensalidade_original_centavos,
      adicionais_centavos: p.adicionais_centavos,
      mensalidade_final_centavos: p.mensalidade_final_centavos,
      adesao_original_centavos: p.adesao_original_centavos,
      adesao_final_centavos: p.adesao_final_centavos,
    })),
  };
}
