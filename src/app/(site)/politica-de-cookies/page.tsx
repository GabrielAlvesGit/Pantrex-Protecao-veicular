import type { Metadata } from "next";
import Link from "next/link";
import { AoRolar } from "@/components/site/ao-rolar";
import { TituloDaPagina } from "@/components/site/titulo-da-pagina";

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "O que a Pantrex guarda no seu navegador e para quê.",
};

const CATEGORIAS = [
  {
    titulo: "Cookie de login",
    status: "Só para quem entra no sistema",
    texto:
      "Mantém aberta a sessão de vendedores e administradores. O login vale até 3 dias, e nenhum script da página consegue ler. Quem só visita o site não recebe esse cookie.",
  },
  {
    titulo: "Lembrança da sua escolha",
    status: "Só se você aceitar",
    texto:
      "Ao aceitar o aviso, o navegador guarda essa resposta, e ele não aparece de novo. A informação fica no seu aparelho e não é enviada para ninguém.",
  },
  {
    titulo: "Tutorial já visto",
    status: "Quando você começa ou pula o tutorial",
    texto:
      "O navegador guarda só que você já viu, para o convite não aparecer em toda visita. A informação fica no seu aparelho e não é enviada para ninguém.",
  },
];

export default function PoliticaDeCookies() {
  return (
    <>
      <TituloDaPagina titulo="Política de cookies">
        O que guardamos no seu navegador e para quê. Não usamos cookies de propaganda nem de medição.
      </TituloDaPagina>

      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <AoRolar className="max-w-2xl">
          <h2 className="text-4xl font-bold">O que são cookies</h2>
          <p className="mt-4 text-lg leading-relaxed text-grafite">
            Cookies e registros locais são pequenos arquivos salvos pelo navegador para lembrar preferências entre uma
            visita e outra — como manter sua escolha de consentimento ou sustentar uma sessão de acesso.
          </p>
        </AoRolar>

        <ul className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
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
            Toque no ícone de cookies, no canto inferior direito, e em “Esquecer minha escolha”. Limpar os dados de
            navegação do aparelho apaga tudo, inclusive a lembrança do tutorial.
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
