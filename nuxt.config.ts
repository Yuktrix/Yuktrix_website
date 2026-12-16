// https://nuxt.com/docs/api/configuration/nuxt-config
const SITE_URL = process.env.NUXT_PUBLIC_SITE_URL || 'https://yuktrix.in'
const GA4_ID = process.env.NUXT_PUBLIC_GA4_ID || ''
const WHATSAPP_NUMBER = process.env.NUXT_PUBLIC_WHATSAPP_NUMBER || ''

const TITLE = 'Yuktrix | Quant research, trading automation, AI and software'
const DESCRIPTION
  = 'Yuktrix tests and automates trading strategies for Indian markets, and builds AI agents, ERP, CRM, dashboards and apps for growing businesses.'

const organisation = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Yuktrix',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  email: 'ceo@yuktrix.org',
  description: DESCRIPTION,
  address: { '@type': 'PostalAddress', addressLocality: 'Ranipet', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
  sameAs: [
    'https://www.linkedin.com/company/yuktrixin/',
    'https://www.instagram.com/yuktrix/',
    'https://x.com/yuktrix',
  ],
}

const script: Array<Record<string, unknown>> = [
  { type: 'application/ld+json', innerHTML: JSON.stringify(organisation) },
]
if (GA4_ID) {
  script.unshift(
    { src: `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`, async: true },
    { innerHTML: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA4_ID}',{anonymize_ip:true});` },
  )
}

export default defineNuxtConfig({
  devtools: { enabled: false },
  modules: ['@netlify/nuxt', '@nuxtjs/tailwindcss', '@nuxtjs/sitemap'],
  compatibilityDate: '2026-02-23',
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: { siteUrl: SITE_URL, ga4Id: GA4_ID, whatsappNumber: WHATSAPP_NUMBER, contactEmail: organisation.email },
  },
  site: { url: SITE_URL, name: 'Yuktrix' },
  sitemap: { sources: ['/api/__sitemap__/urls'], autoLastmod: true },
  routeRules: {
    // Addresses from the previous site
    '/demo': { redirect: { to: '/contact', statusCode: 301 } },
    '/business': { redirect: { to: '/assistant', statusCode: 301 } },
    '/case-studies': { redirect: { to: '/projects', statusCode: 301 } },
  },
  nitro: { prerender: { crawlLinks: true, routes: ['/'] } },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'en-IN' },
      title: TITLE,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: DESCRIPTION },
        { name: 'theme-color', content: '#e8edfb' },
        { property: 'og:site_name', content: 'Yuktrix' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:locale', content: 'en_IN' },
        { name: 'twitter:site', content: '@yuktrix' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/archivo-text.woff2', crossorigin: '' },
      ],
      script,
    },
  },
})
