import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      manifest: {
        name: 'PicPod Photo Booth',
        short_name: 'PicPod',
        description: 'Capture, decorate and download photo strips in your browser.',
        theme_color: '#faf9fd',
        background_color: '#faf9fd',
        display: 'standalone',
        icons: [
          { src: 'picpod.png', sizes: '192x192', type: 'image/png' },
          { src: 'picpod-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,png,jpg,woff2}'],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
