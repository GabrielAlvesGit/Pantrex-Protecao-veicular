import { exigirSessao } from "@/infrastructure/supabase/sessao";

export default async function LayoutDaConfiguracao({ children }: LayoutProps<"/painel/config">) {
  await exigirSessao("admin");
  return children;
}
