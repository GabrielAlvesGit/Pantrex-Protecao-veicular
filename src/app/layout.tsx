import type { Metadata, Viewport } from "next";
import { Figtree, Urbanist } from "next/font/google";
import "./globals.css";

const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: { default: "Pantrex Proteção Veicular", template: "%s | Pantrex" },
  description: "Cotações e propostas de proteção veicular.",
};

export const viewport: Viewport = { themeColor: "#3D49AD" };

export default function LayoutRaiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={`${urbanist.variable} ${figtree.variable}`}>
      {/* Extensões do navegador, como a ColorZilla, põem atributos no body antes do React. Vale só para esta tag */}
      <body suppressHydrationWarning className="min-h-dvh antialiased">
        {children}
      </body>
    </html>
  );
}
