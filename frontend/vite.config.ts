import { defineConfig } from 'vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import tanstackRouter from '@tanstack/router-plugin/vite'
import { resolve } from 'node:path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [tanstackRouter({ autoCodeSplitting: true }), viteReact(), tailwindcss()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      onwarn(warning, warn) {
        // Bỏ qua các warning liên quan đến ESLint
        if (warning.code === 'PLUGIN_WARNING') return
        if (warning.message.includes('ESLint')) return
        if (warning.message.includes('lint')) return
        warn(warning)
      },
    },
  },
  server: {
    host: true,
    port: 3001,
    open: true,
    watch: {
      usePolling: true,
    },
    allowedHosts: ['ec2-54-87-140-66.compute-1.amazonaws.com', '54.87.140.66', 'localhost', 'spendlens.store'],
  },
})
