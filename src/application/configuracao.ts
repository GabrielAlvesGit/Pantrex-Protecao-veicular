import { z } from "zod";
import { dataValida } from "@/domain/motor/basico";
import { ESTADOS, limparCelular } from "@/lib/formato";

const nome = z.string().trim().min(2, "Dê um nome, com pelo menos 2 letras.").max(160, "Use até 160 letras.");
const centavos = (mensagem: string) => z.number(mensagem).int(mensagem).min(0, mensagem).max(100_000_000_00, "Esse valor é alto demais.");
const ids = z.array(z.string());
/** Vazio quando o cadastro é novo: o id nasce do nome */
const id = z.string().regex(/^[a-z0-9_-]*$/);

export const regraDaRegional = z.object({
  id, nome,
  ufs: z.array(z.string().refine((uf) => uf in ESTADOS)).min(1, "Marque pelo menos um estado."),
});

export const regraDaBase = z.object({
  id, nome,
  publico: z.enum(["interno", "externo"], "Escolha o público."),
  regionais: ids.min(1, "Marque pelo menos uma regional. Sem ela, a base não consegue cotar."),
});

export const regraDoServico = z.object({
  id, nome,
  tipo: z.enum(["assistencia", "beneficio"], "Escolha o tipo."),
  descricao: z.string().trim().max(500, "Use até 500 letras.").nullable(),
});

export const regraDoAdicional = z.object({
  id, nome,
  preco_centavos: centavos("Digite o preço. Se não tiver custo, digite 0."),
  conflita_com: ids,
});

export const regraDoPlano = z.object({
  id, nome,
  descricao: z.string().trim().max(200, "Use até 200 letras."),
  tipo_veiculo: z.enum(["carro", "moto", "caminhao"], "Escolha o tipo de veículo."),
  ordem: z.number("Digite a ordem.").int("Digite um número inteiro.").min(0).max(999),
  regionais: ids.min(1, "Marque pelo menos uma regional."),
  composicao: z.record(
    z.string(),
    z.object({
      servicos: z.array(z.object({ servico: z.string(), detalhe: z.string().trim().max(160).nullable() })),
      adicionais: z.array(z.object({ adicional: z.string(), preco_centavos: centavos("Confira o preço dos adicionais marcados.") })),
    }),
  ),
});

const data = z.string().refine(dataValida, "Escolha a data.");
const valorDaFaixa = centavos("Há valor em branco ou inválido nas faixas.");

export const regraDaTabela = z.object({
  id, nome,
  regional: z.string().min(1, "Escolha a regional."),
  vigente_de: data,
  vigente_ate: data.nullable(),
  adesao_padrao_centavos: centavos("Digite a adesão padrão."),
  faixas: z
    .array(
      z.object({
        categoria: z.string(),
        fipe_de_centavos: valorDaFaixa,
        fipe_ate_centavos: valorDaFaixa,
        adesao_centavos: valorDaFaixa.nullable(),
        participacao: z.discriminatedUnion("tipo", [
          z.object({ tipo: z.literal("fixa"), centavos: valorDaFaixa }),
          z.object({ tipo: z.literal("percentual"), bps: z.number("Confira a participação.").int().min(0).max(10_000, "A participação vai até 100%.") }),
        ]),
        cobra_rastreador: z.boolean(),
        mensalidades: z.record(z.string(), valorDaFaixa),
      }),
    )
    .max(1000),
});

const senha = z.string().min(8, "A senha precisa de pelo menos 8 caracteres.").max(72, "Use até 72 caracteres.");

export const regraDoUsuario = z.object({
  nome,
  email: z.string().trim().toLowerCase().pipe(z.email("Digite um e-mail, como nome@empresa.com.br.")),
  whatsapp: z.string().transform(limparCelular).refine((n) => /^\d{10,11}$/.test(n), "Digite o WhatsApp com DDD. Ele aparece na proposta."),
  papel: z.enum(["vendedor", "admin"], "Escolha o perfil."),
  base_id: z.string().min(1, "Escolha a base."),
  ativo: z.boolean(),
});
export const regraDoUsuarioNovo = regraDoUsuario.extend({ senha });
export const regraDoUsuarioExistente = regraDoUsuario.extend({ senha: z.literal("").or(senha) });
