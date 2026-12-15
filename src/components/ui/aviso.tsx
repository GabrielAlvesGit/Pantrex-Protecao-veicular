import type { ReactNode } from "react";

const TONS = {
  neutro: "bg-ceu-claro text-noite",
  sucesso: "bg-sucesso-claro text-sucesso",
  atencao: "bg-aurora text-noite",
  perigo: "bg-perigo-claro text-perigo",
};

export function Aviso({ tom = "neutro", titulo, children, className = "" }: { tom?: keyof typeof TONS; titulo?: string; children?: ReactNode; className?: string }) {
  return (
    <div role={tom === "perigo" ? "alert" : "status"} className={`rounded-cartao px-5 py-4 ${TONS[tom]} ${className}`}>
      {titulo && <p className="font-semibold">{titulo}</p>}
      {children}
    </div>
  );
}

/** Lista sem nada: diz por quê e qual é o próximo passo. */
export function Vazio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="rounded-cartao border border-dashed border-[#b9bac1] px-6 py-12 text-center">
      <p className="font-titulo text-xl font-bold">{titulo}</p>
      {children && <div className="mx-auto mt-2 flex max-w-md flex-col items-center gap-5 text-grafite">{children}</div>}
    </div>
  );
}
