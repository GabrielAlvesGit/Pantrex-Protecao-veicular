export function TituloDaPagina({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="banner-topo h-108 border-b-4 border-sol bg-linear-to-tr from-indigo-forte to-indigo-fundo text-white md:h-96">
      <div className="mx-auto max-w-6xl px-6 pt-34 pb-12 md:pt-38 md:pb-16">
        <div className="banner-texto">
          <h1 className="text-5xl font-bold md:text-6xl">{titulo}</h1>
          <p className="mt-5 max-w-xl text-lg">{children}</p>
        </div>
      </div>
    </div>
  );
}
