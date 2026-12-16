/** Ícones do painel, em traço de 24 × 24. São sempre decorativos: o texto ao lado é que diz o que é. */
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
