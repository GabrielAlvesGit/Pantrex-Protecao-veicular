import "server-only";

/** Endereço completo da proposta, para copiar e mandar pelo WhatsApp. */
export function linkDaProposta(token: string): string {
  return new URL(`/p/${token}`, process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").toString();
}
