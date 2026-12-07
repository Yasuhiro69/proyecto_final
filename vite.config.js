import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      // Actualiza la app sola cuando subas una versión nueva
      registerType: 'autoUpdate',
      // Archivos de public que también se guardan para usarse sin Internet
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'logo.svg'],
      // Datos de la app instalada
      manifest: {
        name: 'Mi Inventario',
        short_name: 'Inventario',
        description: 'App de práctica que consume la API de Rubrika',
        lang: 'es-MX',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#130926',
        theme_color: '#7b2cbf',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      // Reglas de caché del service worker
      workbox: {
        runtimeCaching: [
          {
            // Consultas a /me y /items de la API de Rubrika
            urlPattern: /^https:\/\/rubrika\.mx\/api\/v1\/(me|items)/,
            method: 'GET',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-rubrika',
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 // 24 horas
              },
              cacheableResponse: {
                statuses: [200]
              }
            }
          }
        ]
      }
    })
  ]
})