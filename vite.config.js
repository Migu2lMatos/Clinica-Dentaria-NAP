import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5177, strictPort: true },
  preview: { port: 5177, strictPort: true },
  build: {
    // es2022: `color-mix()`, `:is()` e o resto do CSS moderno usado aqui não
    // são transpilados de qualquer forma; o alvo só afecta o JS.
    target: 'es2022',
    rollupOptions: {
      output: {
        // O GSAP é grande e nunca muda entre deploys de conteúdo: separá-lo
        // mantém-no em cache quando o resto do site é reconstruído.
        manualChunks: { gsap: ['gsap', 'gsap/ScrollTrigger'] },
      },
    },
  },
})
