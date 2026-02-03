// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss'],

  // Deploy to Netlify
  nitro: {
    preset: 'netlify',
  },
  
  runtimeConfig: {
    replicateApiToken: process.env.REPLICATE_API_TOKEN,
  },

  tailwindcss: {
    cssPath: '~/assets/css/tailwind.css',
  },

  app: {
    head: {
      title: 'Interior AI - Redesign Your Room',
      meta: [
        { name: 'description', content: 'Transform your room with AI-powered interior design' }
      ],
    }
  }
})
