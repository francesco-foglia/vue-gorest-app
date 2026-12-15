import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [tailwindcss(), vue(), vuetify()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Auto-imported components are discovered one page at a time: pre-bundling them reloads the page at every new one
  optimizeDeps: {
    exclude: ['vuetify'],
  },
  test: {
    environment: 'jsdom',
    testTimeout: 30_000,
    setupFiles: ['./src/test-setup.ts'],
    server: {
      deps: {
        inline: ['vuetify'],
      },
    },
  },
})
