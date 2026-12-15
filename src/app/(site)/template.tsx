import { TransicaoDePagina } from "@/components/transicao-de-pagina";

export default function TemplateDoSite({ children }: { children: React.ReactNode }) {
  return <TransicaoDePagina>{children}</TransicaoDePagina>;
}
