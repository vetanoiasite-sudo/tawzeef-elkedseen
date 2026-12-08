import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    // Tawzeef-elkedseen (2026-12-08): its own dev port, so it runs next to the main Tawzeef
    // (5173, and the 5174+ ports Vite falls back to) on the same machine.
    port: 5185,
    strictPort: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    // `npm run build` writes straight into the .NET API's wwwroot, so `dotnet run`
    // (after a build) serves the SPA itself — no separate Vite server needed in production.
    // The backend lives in the sibling folder Tawzeef-elkedseen-Api (this copy's own backend,
    // never the main Tawzeef-Api).
    outDir: path.resolve(import.meta.dirname, '../../Tawzeef-elkedseen-Api/src/Tawzeef.Api/wwwroot'),
    emptyOutDir: true,
  },
})
