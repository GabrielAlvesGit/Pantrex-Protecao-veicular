import { Cabecalho } from "@/components/site/cabecalho";
import { Cookies } from "@/components/site/cookies";
import { Rodape } from "@/components/site/rodape";
import { TutorialDoSite } from "@/components/site/tutorial-do-site";

export default function LayoutDoSite({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Cabecalho />
      <main className="flex-1">{children}</main>
      <Rodape />
      <Cookies />
      <TutorialDoSite />
    </div>
  );
}
