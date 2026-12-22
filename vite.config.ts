import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
export default defineConfig({
  publicDir: false,
  plugins: [react()],
  build: {
    target: "es2022",
    cssCodeSplit: false,
    rollupOptions: {
      input: { visitor: "web/visitor.tsx", studio: "web/studio.tsx" },
      output: { entryFileNames: "[name].js", assetFileNames: "[name][extname]" },
    },
  },
})
