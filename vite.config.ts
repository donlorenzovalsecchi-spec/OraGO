import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Su GitHub Pages l'app vive in /<nome-repository>/ (impostato dal workflow di deploy)
const base = process.env.BASE_PATH ?? '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['brand/favicon-48.png', 'brand/apple-touch-icon.png'],
      manifest: {
        name: 'Oratorio Estivo 2027',
        short_name: 'Oratorio 2027',
        description: "L'app degli animatori e dei volontari dell'Oratorio Estivo 2027 – Pastorale Giovanile Luino",
        lang: 'it',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F8FAFC',
        theme_color: '#2563EB',
        icons: [
          { src: 'brand/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'brand/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}', 'brand/{simbolo,logo-completo}-*.png', 'brand/icon-*.png', 'brand/favicon-48.png'],
      },
    }),
  ],
})
