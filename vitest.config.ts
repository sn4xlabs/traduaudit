import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

// Configuración propia de los tests: no carga el plugin de React Router ni el servidor de Shopify.
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    include: ["app/**/*.test.{ts,tsx}", "test/**/*.test.{ts,tsx}"],
    environment: "node",
  },
});
