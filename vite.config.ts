import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

// Substitui o @lovable.dev/vite-tanstack-config.
// - tanstackStart: rotas por arquivo + rotas de servidor (/api/chat)
// - nitro: empacota o servidor; na Vercel detecta o ambiente e gera
//   a saída no formato dela automaticamente (preset "vercel")
// - server.entry "server": usa src/server.ts (página de erro personalizada)
export default defineConfig({
  server: { port: 8080 },
  plugins: [
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
    }),
    nitro(),
    viteReact(),
  ],
});
