import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages proje sayfası alt yolunda (/iklim-kalkani/) çalışması için göreli yollar
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port: 5173, host: true },
})
