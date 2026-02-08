import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  base: './',
  server: {
    proxy: {
      '/gql': {
        target: 'https://gql.twitch.tv/gql',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/gql/, ''),
        secure: false,
      }
    }
  }
})
