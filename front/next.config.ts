import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O back é um pacote em TypeScript, ao lado do front
  transpilePackages: ["@pantrex/back"],
  turbopack: {
    root: path.join(import.meta.dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
