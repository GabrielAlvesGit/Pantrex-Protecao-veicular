import type { Metadata } from "next";
import { sair } from "@/app/entrar/acoes";
import { Menu } from "@/components/painel/menu";
import { TutorialDoPainel } from "@/components/painel/tutorial-do-painel";
import { Toasts } from "@/components/ui/toast";
import { exigirSessao } from "@/infrastructure/supabase/sessao";

export const metadata: Metadata = { robots: { index: false } };

export default async function LayoutDoPainel({ children }: { children: React.ReactNode }) {
  const perfil = await exigirSessao();
  return (
    <div className="min-h-dvh bg-nevoa lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <Menu nome={perfil.nome} admin={perfil.papel === "admin"} sair={sair} />
      <main className="min-w-0">{children}</main>
      <Toasts />
      <TutorialDoPainel admin={perfil.papel === "admin"} />
    </div>
  );
}
