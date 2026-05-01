import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/bria-api': {
        target: 'https://engine.prod.bria-api.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/bria-api/, ''),
        secure: true,
      },
    },
  },
})
