import { exigirSessao } from "@/infrastructure/supabase/sessao";
import { Abas } from "./abas";

export default async function LayoutDaConfiguracao({ children }: LayoutProps<"/painel/config">) {
  await exigirSessao("admin");
  return (
    <>
      <Abas />
      {children}
    </>
  );
}
