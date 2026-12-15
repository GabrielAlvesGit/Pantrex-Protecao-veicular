/** R7: tira acento, passa para maiúscula e apaga o que não for letra ou número. */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

/** R17: divide inteiros arredondando meio centavo para cima, sem passar por número quebrado. */
export function dividirArredondando(numerador: number, divisor: number): number {
  return Math.floor((2 * numerador + divisor) / (2 * divisor));
}

export function dataValida(data: unknown): data is string {
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const d = new Date(`${data}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === data;
}

/** Soma dias a uma data AAAA-MM-DD, sem depender do fuso de quem roda. */
export function somarDias(data: string, dias: number): string {
  const d = new Date(`${data}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

export function centavosValidos(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isSafeInteger(valor) && valor >= 0;
}
