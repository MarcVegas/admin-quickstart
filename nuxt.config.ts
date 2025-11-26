// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: [
    '@nuxt/image',
    '@nuxt/scripts',
    '@nuxtjs/tailwindcss',
    'shadcn-nuxt',
    '@pinia/nuxt',
    '@prisma/nuxt',
    '@hebilicious/vue-query-nuxt',
    '@nuxtjs/supabase',
    '@vite-pwa/nuxt'
  ],
  app: {
    head: {
      title: 'Admin QuickStart',
      meta: [
        { name: 'description', content: 'Production-ready Nuxt 3 admin dashboard with RBAC, CMS, and asset management' }
      ]
    }
  },
  shadcn: {
    prefix: '',
    componentDir: './components/ui'
  },
  supabase: {
    redirect: false
  },
  pwa: {
    registerType: 'autoUpdate',
    workbox: {
      navigateFallback: '/',
      runtimeCaching: [
        {
          urlPattern: '/api/.*',
          handler: 'NetworkFirst',
          method: 'GET',
          options: { cacheName: 'api-cache', expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 } }
        }
      ]
    },
    client: {
      installPrompt: true,
      periodicSyncForUpdates: 24 * 60 * 60
    },
    manifest: {
      name: 'Admin QuickStart',
      short_name: 'AdminQS',
      display: 'standalone',
      start_url: '/',
      background_color: '#ffffff',
      theme_color: '#0ea5e9',
      icons: []
    }
  },
  alias: {
    ".prisma/client/index-browser": "./node_modules/.prisma/client/index-browser.js"
  }
})
