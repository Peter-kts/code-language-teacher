import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { handleChat } from './server/chat.mjs'
import { handlePractice } from './server/practice.mjs'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'chat-api',
      configureServer(server) {
        server.middlewares.use('/api/chat', handleChat)
        server.middlewares.use('/api/practice', handlePractice)
      },
      configurePreviewServer(server) {
        server.middlewares.use('/api/chat', handleChat)
        server.middlewares.use('/api/practice', handlePractice)
      },
    },
  ],
  worker: { format: 'es' },
  // Monaco is one big chunk; that's expected for an editor app.
  build: { chunkSizeWarningLimit: 3500 },
})
