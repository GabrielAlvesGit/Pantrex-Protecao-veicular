import { TransicaoDePagina } from "@/components/transicao-de-pagina";

export default function TemplateDoPainel({ children }: { children: React.ReactNode }) {
  return <TransicaoDePagina>{children}</TransicaoDePagina>;
}
