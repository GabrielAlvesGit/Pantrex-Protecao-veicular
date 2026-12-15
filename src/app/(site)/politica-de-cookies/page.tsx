import type { Metadata } from "next";
import Link from "next/link";
import { AoRolar } from "@/components/site/ao-rolar";
import { TituloDaPagina } from "@/components/site/titulo-da-pagina";

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Como os cookies e preferências locais funcionam neste site de demonstração.",
};

const CATEGORIAS = [
  {
    titulo: "Cookies essenciais e de sessão",
    status: "Sempre ativos",
    texto:
      "Necessários para manter a sessão autenticada no painel interno e lembrar a preferência escolhida no aviso de cookies do navegador.",
  },
  {
    titulo: "Cookies de análise (demonstrativo)",
    status: "Controlado pelo aviso",
    texto:
      "Em um ambiente de produção, aceitar essa categoria habilitaria o Google Analytics para medir acessos e páginas mais visitadas. Neste projeto, a opção é apenas ilustrativa e não envia dados a serviços externos.",
  },
];

export default function PoliticaDeCookies() {
  return (
    <>
      <TituloDaPagina titulo="Política de cookies">
        Entenda o que guardamos no navegador e como funciona o controle demonstrativo de consentimento.
      </TituloDaPagina>

      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <AoRolar className="max-w-2xl">
          <h2 className="text-4xl font-bold">O que são cookies</h2>
          <p className="mt-4 text-lg leading-relaxed text-grafite">
            Cookies e registros locais são pequenos arquivos salvos pelo navegador para lembrar preferências entre uma
            visita e outra — como manter sua escolha de consentimento ou sustentar uma sessão de acesso.
          </p>
        </AoRolar>

        <ul className="mt-12 grid gap-8 md:grid-cols-2">
          {CATEGORIAS.map(({ titulo, status, texto }, i) => (
            <AoRolar key={titulo} as="li" atraso={i * 100} className="border-t-3 border-indigo pt-6">
              <p className="text-sm font-semibold text-indigo-forte">{status}</p>
              <h3 className="mt-1 text-2xl font-bold">{titulo}</h3>
              <p className="mt-3 text-lg leading-relaxed text-grafite">{texto}</p>
            </AoRolar>
          ))}
        </ul>
      </section>

      <section className="bg-noite text-white">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
          <AoRolar as="h2" className="text-3xl font-bold">Como alterar sua escolha</AoRolar>
          <AoRolar as="p" atraso={80} className="mt-4 max-w-2xl text-lg leading-relaxed text-ceu">
            Você pode clicar no ícone circular de cookies no canto inferior direito a qualquer momento para aceitar ou
            recusar novamente, ou limpar os dados de navegação nas configurações do seu navegador.
          </AoRolar>
          <AoRolar className="mt-8" atraso={140}>
            <Link
              href="/privacidade"
              className="inline-block rounded-full bg-sol px-7 py-3.5 font-semibold text-noite hover:bg-sol-claro"
            >
              Ler política de privacidade
            </Link>
          </AoRolar>
        </div>
      </section>
    </>
  );
}
