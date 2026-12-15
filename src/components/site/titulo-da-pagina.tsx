export function TituloDaPagina({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="border-b-4 border-sol bg-linear-to-tr from-indigo-forte to-indigo-fundo text-white">
      <div className="mx-auto max-w-6xl px-6 pt-34 pb-16 md:pt-38 md:pb-20">
        <h1 className="text-5xl font-bold md:text-6xl">{titulo}</h1>
        <p className="mt-5 max-w-xl text-lg">{children}</p>
      </div>
    </div>
  );
}
