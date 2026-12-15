import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** Cada camada só conhece as de dentro: app > application > domain. */
function camada(pasta, proibidos, motivo) {
  return {
    files: [`src/${pasta}/**/*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: proibidos.flatMap((p) => [`@/${p}/**`, `**/../${p}/**`]),
              message: motivo,
            },
          ],
        },
      ],
    },
  };
}

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  camada(
    "domain",
    ["app", "components", "application", "infrastructure"],
    "O domínio é puro: não conhece tela, caso de uso nem banco.",
  ),
  camada(
    "application",
    ["app", "components", "infrastructure"],
    "O caso de uso fala com o banco pelos contratos do domínio.",
  ),
  camada(
    "components",
    ["app", "application", "infrastructure"],
    "Componente recebe dados prontos e chama ações da rota.",
  ),
  globalIgnores([".next/**", "next-env.d.ts", "agentes/**", ".claude/**"]),
]);
