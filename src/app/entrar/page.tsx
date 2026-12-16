import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/ui/aviso";
import { Toasts } from "@/components/ui/toast";
import { obterSessao } from "@/infrastructure/supabase/sessao";
import { FormularioDeEntrada } from "./formulario";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

export default async function Entrar({ searchParams }: PageProps<"/entrar">) {
  if (await obterSessao()) redirect("/painel");
  const { volta, motivo } = await searchParams;

  return (
    <main className="grid min-h-dvh max-lg:grid-rows-[auto_1fr] lg:grid-cols-[1.1fr_1fr]">
      <div className="amanhecer relative flex min-h-44 flex-col justify-between px-6 py-8 lg:px-14 lg:py-12">
        <Link href="/" aria-label="Pantrex, página inicial" className="w-fit">
          <Image src="/marca/logo-claro.svg" alt="" width={154} height={36} priority unoptimized />
        </Link>
        <p className="hidden max-w-sm font-titulo text-5xl leading-tight font-bold text-balance text-white lg:mb-[36vh] lg:block">
          Do primeiro contato à proposta, na mesma conversa.
        </p>
      </div>
      <div className="grid justify-items-center px-6 py-12 lg:items-center">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-bold">Entrar</h1>
          <p className="mt-2 text-grafite">Use o e-mail e a senha que o administrador criou para você.</p>
          {motivo === "sessao" && (
            <Aviso tom="atencao" titulo="Entre de novo" className="mt-6">
              Sua conta entrou em outro lugar, ou já passaram 3 dias do último login.
            </Aviso>
          )}
          <FormularioDeEntrada volta={typeof volta === "string" ? volta : ""} />
        </div>
      </div>
      <Toasts />
    </main>
  );
}
