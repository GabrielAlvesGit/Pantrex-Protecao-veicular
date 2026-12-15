"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

type Escolha = "aceito" | "recusado" | null;
const CHAVE = "pantrex-cookies-demo";

function ouvirArmazenamento(avisar: () => void) {
  window.addEventListener("storage", avisar);
  window.addEventListener("pantrex-cookies", avisar);
  return () => {
    window.removeEventListener("storage", avisar);
    window.removeEventListener("pantrex-cookies", avisar);
  };
}

function lerEscolha(): Escolha {
  try {
    const valor = window.localStorage.getItem(CHAVE);
    return valor === "aceito" || valor === "recusado" ? valor : null;
  } catch {
    return null;
  }
}

/** Círculo discreto no canto da tela com aviso demonstrativo de cookies. */
export function Cookies() {
  const [aberto, setAberto] = useState(true);
  const escolha = useSyncExternalStore(ouvirArmazenamento, lerEscolha, () => null);

  function responder(valor: Exclude<Escolha, null>) {
    try {
      window.localStorage.setItem(CHAVE, valor);
      window.dispatchEvent(new Event("pantrex-cookies"));
    } catch {
      // Ambiente sem armazenamento local apenas fecha a caixa
    }
    setAberto(false);
  }

  return (
    <div
      className="fixed right-5 bottom-5 z-30 flex flex-col items-end gap-3"
      onKeyDown={(e) => e.key === "Escape" && setAberto(false)}
    >
      {aberto && (
        <div
          id="caixa-cookies"
          role="dialog"
          aria-label="Preferências de cookies"
          className="w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-linha bg-papel p-5 text-noite shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-titulo text-lg font-bold">Cookies</h2>
            <button
              type="button"
              onClick={() => setAberto(false)}
              aria-label="Fechar preferências de cookies"
              className="grid size-7 place-items-center rounded-full text-grafite hover:bg-areia hover:text-noite"
            >
              ×
            </button>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-grafite">
            Aviso apenas demonstrativo. Em produção, essa escolha conectaria ao Google Analytics para medir visitas com
            o seu consentimento.{" "}
            <Link href="/politica-de-cookies" className="font-semibold text-indigo-forte underline underline-offset-4">
              Política de cookies
            </Link>
            {" · "}
            <Link href="/privacidade" className="font-semibold text-indigo-forte underline underline-offset-4">
              Privacidade
            </Link>
          </p>

          {escolha && (
            <p className="mt-3 rounded-lg bg-areia px-3 py-1.5 text-xs font-medium text-noite">
              Preferência atual: {escolha === "aceito" ? "cookies aceitos" : "cookies recusados"}
            </p>
          )}

          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => responder("recusado")}
              className="min-h-9 rounded-full border border-linha px-4 text-sm font-semibold text-noite hover:bg-areia"
            >
              Não aceitar
            </button>
            <button
              type="button"
              onClick={() => responder("aceito")}
              className="min-h-9 rounded-full bg-indigo-forte px-4 text-sm font-semibold text-white hover:bg-indigo-fundo"
            >
              Aceitar
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-expanded={aberto}
        aria-controls="caixa-cookies"
        aria-label="Preferências de cookies"
        onClick={() => setAberto((atual) => !atual)}
        className="grid size-13 place-items-center rounded-full border border-white/15 bg-noite text-sol shadow-lg hover:bg-indigo-forte hover:text-white"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current stroke-[1.8]">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 12a9 9 0 1 1-9-9c.3 1.7 1.6 3 3.3 3.3.3 1.7 1.6 3 3.3 3.3.2 1 .4 1.6.4 2.4Z"
          />
          <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
          <circle cx="13.5" cy="15" r="1" fill="currentColor" stroke="none" />
          <circle cx="8.5" cy="15.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="11" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      </button>
    </div>
  );
}
