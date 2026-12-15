import { z } from "zod";
import { ETAPAS, type Etapa } from "@/domain/negociacao";
import { ESTADOS, lerReais, limparCelular, limparPlaca } from "@/lib/formato";

const texto = z.string().trim();
const vazioViraNulo = (v: string) => v || null;
/** O modelo do ano que vem já é vendido neste ano */
const anoMaximo = () => new Date().getFullYear() + 1;

/** RF03. E-mail, placa e ano são opcionais: no primeiro contato, o vendedor pode ainda não ter. */
export const regraDaNegociacao = z.object({
  id: texto.transform(vazioViraNulo).pipe(z.uuid().nullable()),
  cliente_nome: texto.min(2, "Digite o nome do cliente.").max(120, "Use até 120 letras."),
  cliente_celular: texto.transform(limparCelular).refine((n) => /^[1-9]{2}(9\d{8}|[2-9]\d{7})$/.test(n), "Digite o celular com DDD, como (11) 91234-5678."),
  cliente_email: texto.transform(vazioViraNulo).pipe(z.email("Confira o e-mail: falta alguma parte.").nullable()),
  placa: texto
    .transform(limparPlaca)
    .refine((p) => p === "" || /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(p), "A placa tem 7 caracteres, como ABC1D23 ou ABC-1234.")
    .transform(vazioViraNulo),
  tipo: z.enum(["carro", "moto", "caminhao"], "Escolha o tipo do veículo."),
  marca: texto.min(1, "Escolha a marca.").max(80),
  modelo: texto.min(1, "Escolha o modelo.").max(160),
  ano_modelo: texto
    .refine((a) => a === "" || /^\d{4}$/.test(a), "Digite o ano com 4 números.")
    .refine((a) => !/^\d{4}$/.test(a) || (Number(a) >= 1900 && Number(a) <= anoMaximo()), {
      error: () => `Digite um ano entre 1900 e ${anoMaximo()}.`,
    })
    .transform((a) => (a ? Number(a) : null)),
  valor_fipe_centavos: texto.transform((v, ctx) => {
    const centavos = lerReais(v);
    if (centavos) return centavos;
    ctx.addIssue({ code: "custom", message: "Informe o valor FIPE, como 77.829,00." });
    return z.NEVER;
  }),
  uf: z.string().refine((uf) => uf in ESTADOS, "Escolha o estado onde o veículo circula."),
});

export type DadosDaNegociacao = z.infer<typeof regraDaNegociacao>;

export const regraDoMovimento = z
  .object({
    negociacao: z.uuid(),
    para: z.enum(Object.keys(ETAPAS) as [Etapa, ...Etapa[]]),
    motivo: texto.max(300, "Use até 300 letras.").optional(),
  })
  .refine((m) => m.para !== "perdida" || (m.motivo?.length ?? 0) >= 2, { path: ["motivo"], message: "Escreva o motivo da perda." });

// Tudo isso fica guardado no retrato da cotação: sem limite, caberia qualquer coisa nele
const id = z.string().max(80);
const poucos = (planos: object) => Object.keys(planos).length <= 50;

/** O que a tela de cotação manda. O preço não está aqui: ele é sempre calculado no servidor. */
export const regraDosAjustes = z.object({
  data: id,
  base: id,
  plano: id.nullable(),
  adicionais: z.record(id, z.array(id).max(50)).refine(poucos),
  adesoes: z.record(id, z.number().int().min(0).max(100_000_00)).refine(poucos),
  cupom_pct: z.number().nullable(),
});
