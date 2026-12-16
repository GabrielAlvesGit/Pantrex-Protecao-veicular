"use client";

import { Tutorial, type Tela } from "@/components/ui/tutorial";

const TELAS: Tela[] = [
  {
    nome: "Início",
    em: /^\/$/,
    rota: "/",
    passos: [{ alvo: "valores", titulo: "O que você paga", texto: "São só três valores: a mensalidade, a adesão na entrada e a participação, se precisar usar." }],
  },
  {
    nome: "Planos",
    em: /^\/planos$/,
    rota: "/planos",
    passos: [{ alvo: "comparar", titulo: "Compare os planos", texto: "Cada cartão mostra só o que aquele plano tem de diferente. A lista completa vem logo abaixo." }],
  },
  {
    nome: "Como funciona",
    em: /^\/como-funciona$/,
    rota: "/como-funciona",
    passos: [
      { alvo: "passos", titulo: "Da conversa à proposta", texto: "Você conta do veículo, compara os preços e recebe a proposta no celular, sem senha." },
      { alvo: "entrar", titulo: "Trabalha com a Pantrex?", texto: "Vendedores e administradores entram por aqui. Lá dentro há outro tutorial, tela por tela." },
    ],
  },
];

export function TutorialDoSite() {
  return <Tutorial telas={TELAS} chave="site" convite="Veja como a proteção funciona em quatro passos rápidos." className="top-22" />;
}
