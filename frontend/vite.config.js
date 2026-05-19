import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      devOptions: {
        enabled: true
      },
      manifest: {
        name: "EmpowerHer - Women's Health Companion",
        short_name: "EmpowerHer",
        description: "Your complete women's health companion with cycle tracking, AI insights, and government schemes",
        theme_color: "#f43f5e",
        icons: [
          {
            src: 'favicon.svg',
            sizes: '192x192',
            type: 'image/svg+xml'
          },
          {
            src: 'favicon.svg',
            sizes: '512x512',
            type: 'image/svg+xml'
          }
        ]
      }
    })
  ],
  server: { 
    proxy: { 
      '/api': 'http://localhost:8000',
      '/media': 'http://localhost:8000'
    } 
  }
})

