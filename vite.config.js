import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  build: {
    // Keep memory usage low
    rollupOptions: {
      maxParallelFileOps: 2,
    },
    minify: 'esbuild',
  },
})