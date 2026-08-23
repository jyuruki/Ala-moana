import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/Ala-moana/",
  plugins: [react()],
  build: {
    outDir: "github-dist",
    emptyOutDir: true,
    sourcemap: false,
  },
});
