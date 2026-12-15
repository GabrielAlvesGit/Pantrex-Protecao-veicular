import Image from "next/image";
import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <main className="amanhecer grid min-h-dvh place-items-center px-6 pb-[30vh] text-center text-white">
      <div>
        <Image src="/marca/logo-claro.svg" alt="Pantrex" width={154} height={36} unoptimized className="mx-auto" />
        <h1 className="mt-12 text-4xl font-bold">Não encontramos esta página</h1>
        <p className="mt-4">Confira se o endereço está completo. Se você recebeu uma proposta, peça o link de novo ao vendedor.</p>
        <Link href="/" className="mt-8 inline-flex min-h-11 items-center rounded-full bg-sol px-6 font-semibold text-noite hover:bg-sol-claro">
          Ir para a página inicial
        </Link>
      </div>
    </main>
  );
}
