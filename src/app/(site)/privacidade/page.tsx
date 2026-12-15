import type { Metadata } from "next";
import Link from "next/link";
import { AoRolar } from "@/components/site/ao-rolar";
import { TituloDaPagina } from "@/components/site/titulo-da-pagina";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Como a Pantrex trata os dados informados durante a cotação e na navegação do site.",
};

const TOPICOS = [
  {
    titulo: "Quais dados são coletados",
    texto:
      "Para montar uma cotação, registramos informações do veículo (marca, modelo, ano, placa e UF) e os dados de contato informados durante a conversa, como nome, telefone/WhatsApp e e-mail.",
  },
  {
    titulo: "Para que usamos essas informações",
    texto:
      "Os dados servem exclusivamente para consultar o valor na tabela FIPE, calcular a mensalidade dos planos, gerar o link da sua proposta e registrar o andamento da negociação.",
  },
  {
    titulo: "Acesso e compartilhamento",
    texto:
      "Não vendemos nem cedemos seus dados a terceiros para fins publicitários. O acesso no painel interno é restrito ao vendedor que atende a negociação e aos administradores autorizados.",
  },
  {
    titulo: "Prazo e segurança",
    texto:
      "Cada proposta tem validade de 7 dias e é protegida por link exclusivo. Os registros de atendimento são mantidos em ambiente seguro apenas pelo tempo necessário à prestação do serviço.",
  },
  {
    titulo: "Seus direitos (LGPD)",
    texto:
      "Você pode solicitar a confirmação, correção ou exclusão dos seus dados pessoais a qualquer momento diretamente pelo canal de atendimento com o vendedor.",
  },
];

export default function Privacidade() {
  return (
    <>
      <TituloDaPagina titulo="Política de privacidade">
        Transparência sobre quais dados pedimos, por que eles existem e como ficam protegidos.
      </TituloDaPagina>

      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <ul className="divide-y divide-linha border-y border-linha">
          {TOPICOS.map(({ titulo, texto }, i) => (
            <AoRolar
              as="li"
              key={titulo}
              atraso={Math.min(i * 70, 280)}
              className="grid gap-4 py-8 md:grid-cols-[18rem_1fr] md:gap-12"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-titulo text-sm font-bold text-indigo-forte">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="text-2xl font-bold">{titulo}</h2>
              </div>
              <p className="max-w-2xl text-lg leading-relaxed text-grafite">{texto}</p>
            </AoRolar>
          ))}
        </ul>
      </section>

      <section className="bg-areia/50 border-y border-linha/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-16 md:flex-row md:items-center md:justify-between md:py-20">
          <AoRolar className="max-w-xl">
            <h2 className="text-3xl font-bold">Ambiente demonstrativo</h2>
            <p className="mt-3 text-lg text-grafite">
              A Pantrex é uma marca fictícia criada para demonstração técnica. Nenhuma contratação real é efetivada por
              este site.
            </p>
          </AoRolar>
          <AoRolar className="flex flex-wrap gap-4" atraso={140}>
            <Link
              href="/politica-de-cookies"
              className="rounded-full bg-indigo-forte px-7 py-3.5 font-semibold text-white hover:bg-indigo-fundo"
            >
              Ver política de cookies
            </Link>
            <Link
              href="/como-funciona"
              className="rounded-full border border-linha bg-papel px-7 py-3.5 font-semibold text-noite hover:border-noite"
            >
              Como funciona
            </Link>
          </AoRolar>
        </div>
      </section>
    </>
  );
}
