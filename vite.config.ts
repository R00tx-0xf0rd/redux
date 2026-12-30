import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'url'
import { defineConfig } from 'vite'

const path = fileURLToPath(new URL('./', import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path + '/src',
      '@components': path + '/src/components',
      '@utils': path + '/src/utils',
      '@assets': path + '/src/assets',
    },
  },
})
