import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/StoryOps/',
  build: {
    rolldownOptions: {
      output: {
        // The README and chapter links share the player's stable public URL.
        assetFileNames: asset => asset.names.includes('storyops-demo.mp4')
          ? 'demo/storyops-demo.mp4'
          : 'assets/[name]-[hash][extname]',
      },
    },
  },
})
