import { BotaoLink } from "@/components/ui/botao";

export default function NaoEncontrado() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">Não encontramos esta página</h1>
      <p className="mt-3 text-grafite">O endereço pode estar errado, ou o registro é de outro vendedor.</p>
      <BotaoLink href="/painel/funil" className="mt-8">Ver as suas negociações</BotaoLink>
    </div>
  );
}
