"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { ItemDaBusca } from "@/components/ui/busca";
import type { TipoDeVeiculo } from "@/domain/tipos";

export const CAMINHO_DO_TIPO: Record<TipoDeVeiculo, string> = { carro: "cars", moto: "motorcycles", caminhao: "trucks" };

const guardados = new Map<string, unknown>();

export async function buscarNaFipe<T>(caminho: string): Promise<T | null> {
  if (guardados.has(caminho)) return guardados.get(caminho) as T;
  try {
    const r = await fetch(`/api/fipe/${caminho}`, { signal: AbortSignal.timeout(10_000) });
    if (!r.ok) return null;
    const corpo = await r.json();
    guardados.set(caminho, corpo);
    return corpo;
  } catch {
    return null;
  }
}

/** Lista de marcas, modelos ou anos. Caminho nulo: ainda não é hora de buscar. */
export function useListaDaFipe(caminho: string | null, aoFalhar: () => void) {
  const [lista, setLista] = useState<{ caminho: string; itens: ItemDaBusca[] } | null>(null);
  const falhou = useEffectEvent(aoFalhar);

  useEffect(() => {
    if (!caminho) return;
    let valendo = true;
    buscarNaFipe<ItemDaBusca[]>(caminho).then((itens) => {
      if (!valendo) return;
      setLista({ caminho, itens: itens ?? [] });
      if (!itens) falhou();
    });
    return () => {
      valendo = false;
    };
  }, [caminho]);

  const pronta = lista !== null && lista.caminho === caminho;
  return { itens: pronta ? lista.itens : [], carregando: caminho !== null && !pronta };
}
