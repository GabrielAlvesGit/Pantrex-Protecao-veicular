/** Ícones do sistema, em traço de 24 × 24. São sempre decorativos: o texto ao lado é que diz o que é. */
const DESENHOS = {
  inicio: "M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6",
  funil: "M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v6h-4z",
  cotacoes: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  tabelas: "M4 5h16v14H4zM4 10h16M4 14.5h16M10 10v9",
  planos: "M12 3L4 6v6c0 4.5 3.2 7.6 8 9 4.8-1.4 8-4.5 8-9V6zM8.8 12l2.2 2.2 4.2-4.4",
  adicionais: "M12 8v8M8 12h8M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  servicos: "M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7 7.3 20l5.2-5.2a4 4 0 0 0 5-5.3L15 12l-3-3z",
  regionais: "M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21zM12 7.2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  bases: "M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3",
  usuarios: "M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2.5 20c0-3.5 2.9-5.5 6.5-5.5s6.5 2 6.5 5.5M16 5.5a3.2 3.2 0 0 1 0 6M18 15c2.2.7 3.5 2.4 3.5 5",
  conferencia: "M9 4h6v3H9zM9 5.5H6V21h12V5.5h-3M9 14l2.2 2.2 4.3-4.4",
  ajuda: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.4 9.5a2.6 2.6 0 1 1 3.9 2.2c-.9.5-1.3 1-1.3 2M12 16.8v.2",
  alerta: "M12 4L2.5 20h19zM12 10v4.5M12 17.3v.2",
  fechar: "M6 6l12 12M18 6L6 18",
  editar: "M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5",
  excluir: "M4.5 7h15M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5",
  tirarAcesso: "M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2.5 20.5c0-3.8 3.3-6 7.5-6 1 0 2 .1 2.9.4M16 16l5 5M21 16l-5 5",
  devolverAcesso: "M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2.5 20.5c0-3.8 3.3-6 7.5-6 1 0 2 .1 2.9.4M15.5 18.5l2 2 4-4.2",
  telefone: "M6 3.5h3.5l1.7 4.5L9 9.7a11 11 0 0 0 5.3 5.3l1.7-2.2 4.5 1.7V18a2.5 2.5 0 0 1-2.5 2.5A14.5 14.5 0 0 1 3.5 6 2.5 2.5 0 0 1 6 3.5z",
  email: "M3 5.5h18v13H3zM3.5 6.5l8.5 6.5 8.5-6.5",
  senha: "M6 11h12v9.5H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2.5",
  calendario: "M4 6h16v14.5H4zM4 10.5h16M8 3.5V7M16 3.5V7",
  relogio: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2",
  placa: "M3 7h18v10H3zM3 10h18M7.5 13.5h9",
  valor: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM14.8 9.3c-.5-.9-1.5-1.3-2.8-1.3-1.6 0-2.7.7-2.7 1.9 0 2.8 5.5 1.3 5.5 4.1 0 1.2-1.1 2-2.8 2-1.4 0-2.5-.5-3-1.4M12 6.5V8M12 16v1.5",
  cupom: "M3.5 6.5h17v4a1.5 1.5 0 0 0 0 3v4h-17v-4a1.5 1.5 0 0 0 0-3zM14 9.5l-4 5M10 9.7v.1M14 14.2v.1",
  conversa: "M4 5h16v11.5H11L6.5 20.5v-4H4zM8 9h8M8 12.5h5",
  copiar: "M8.5 8.5H20V20H8.5zM15.5 8.5V4H4v11.5h4.5",
  ver: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z",
  seguir: "M5 12h14M13 6l6 6-6 6",
  voltar: "M19 12H5M11 6l-6 6 6 6",
  perdida: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM9 9l6 6M15 9l-6 6",
  escudo: "M12 3L4 6v6c0 4.5 3.2 7.6 8 9 4.8-1.4 8-4.5 8-9V6z",
  imprimir: "M7 8V3.5h10V8M7 17H4V8h16v9h-3M7 13.5h10v7H7z",
  visto: "M5 12.5l4.5 4.5L19 7.5",
  mais: "M12 5v14M5 12h14",
  sair: "M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9",
  busca: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.5 4.5",
  mover: "M8 9l4-4 4 4M8 15l4 4 4-4",
  cliente: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5c0-3.8 3.3-6 7.5-6s7.5 2.2 7.5 6",
  enviadas: "M21 3L10 14M21 3l-6.5 18L10 14l-7-4.5z",
  vendas: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.5 3.3 5M17 6h3c0 3-1 4.5-3.3 5M12 14v3M8.5 20h7M10 17h4v3h-4z",
  carro: "M5 17H3.5v-4.5l2-1 2-4.5H15l3 4.5 2.5 1V17H19M15 17H9M5.5 11.5h12.5M7 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  moto: "M5.5 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM18.5 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM5.5 16.5l4-5.5h6l-3 5.5h-3L7 9H4.5M15.5 11L14 6.5h3M15.5 11l3 5.5",
  caminhao: "M4.5 17h-2V6H14v11M14 9.5h4l3.5 3.5v4h-2M15.5 17h-7M6.5 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17.5 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
} as const;

export type NomeDoIcone = keyof typeof DESENHOS;

export function Icone({ nome, className = "size-5" }: { nome: NomeDoIcone; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d={DESENHOS[nome]} />
    </svg>
  );
}

/** Texto com o ícone na frente, alinhados. */
export function ComIcone({ nome, className = "", children }: { nome: NomeDoIcone; className?: string; children: React.ReactNode }) {
  return (
    <span className={`inline-flex min-w-0 items-center gap-1.5 ${className}`}>
      <Icone nome={nome} className="size-4 text-indigo" />
      <span className="min-w-0">{children}</span>
    </span>
  );
}
