import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  root: "apps/web",
  plugins: [preact(), tailwind()],
  server: { fs: { allow: ["../.."] }, proxy: { "/api": "http://localhost:8787" } },
  build: { outDir: "dist", emptyOutDir: true, target: "es2020" },
});
