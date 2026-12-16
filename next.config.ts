import type { NextConfig } from "next";

const CABECALHOS = [
  // Ninguém abre o sistema dentro de outro site para enganar quem usa
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  // O estilo vai junto com a página: em rede lenta, a primeira pintura não espera mais um arquivo
  experimental: { inlineCss: true },
  headers: async () => [
    { source: "/:path*", headers: CABECALHOS },
    // O endereço da proposta é a chave dela: não sai no Referer
    { source: "/p/:token", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
  ],
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
