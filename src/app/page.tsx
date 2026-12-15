import Image from "next/image";

export default function Capa() {
  return (
    <main className="amanhecer flex min-h-dvh flex-col px-6 py-10 sm:px-14 sm:py-14">
      <Image src="/marca/logo-claro.svg" alt="Pantrex" width={206} height={48} priority unoptimized />
      <h1 className="mt-[12vh] max-w-2xl text-5xl leading-[1.05] font-bold text-balance text-white sm:text-7xl">
        Proteção pra seguir viagem.
      </h1>
      <p className="mt-5 max-w-md text-lg text-white">
        Pantrex Proteção Veicular: cotações e propostas com o preço certo.
      </p>
    </main>
  );
}
