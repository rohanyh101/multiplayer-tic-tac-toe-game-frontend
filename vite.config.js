import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // removed the proxy configuration since, using direct WebSocket connections
    // with environment variables for backend URL configuration
  },
  // make sure environment variables are available at build time
  define: {
    'process.env': process.env
  }
})
