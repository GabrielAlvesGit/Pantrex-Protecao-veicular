export default function Carregando() {
  return (
    <div role="status" className="mx-auto max-w-7xl animate-pulse px-4 py-8 md:px-8 md:py-10">
      <span className="sr-only">Carregando</span>
      <div className="h-10 w-64 max-w-full rounded-campo bg-ceu-claro" />
      <div className="mt-10 space-y-4">
        <div className="h-28 rounded-cartao bg-ceu-claro" />
        <div className="h-28 rounded-cartao bg-ceu-claro" />
        <div className="h-28 rounded-cartao bg-ceu-claro" />
      </div>
    </div>
  );
}
