import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',  // Changed from 'http://backend:8000'
        changeOrigin: true,
      },
      '/products': {  // Add this for product endpoints
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/media': {  // Add this for media files
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      // Proxy Django static files (e.g. DRF docs JS) to the backend so dev server
      // doesn't try to serve them and cause 404s (fixes jquery / rest_framework 404s)
      '/static': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})