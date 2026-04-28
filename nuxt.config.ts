// https://nuxt.com/docs/api/configuration/nuxt-config
const SITE_URL = process.env.NUXT_PUBLIC_SITE_URL || 'https://yuktrix.in'
const GA4_ID = process.env.NUXT_PUBLIC_GA4_ID || ''
const WHATSAPP_NUMBER = process.env.NUXT_PUBLIC_WHATSAPP_NUMBER || ''
const DEMO_VIDEO_ID = process.env.NUXT_PUBLIC_DEMO_VIDEO_ID || ''

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'YuktriX',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  email: 'ceo@yuktrix.org',
  description: 'Self-hosted Trading ERP for serious market participants in Indian markets.',
  sameAs: [
    'https://www.linkedin.com/company/yuktrixin/',
    'https://www.instagram.com/yuktrix/',
    'https://x.com/yuktrix',
  ],
}

const appSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'YuktriX',
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web, Self-Hosted',
  description:
    'Self-hosted Trading ERP covering the full lifecycle from capital planning to continuous improvement. Built for Indian markets.',
  offers: {
    '@type': 'Offer',
    price: '25000',
    priceCurrency: 'INR',
    priceValidUntil: '2027-12-31',
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.8',
    ratingCount: '15',
  },
  brand: { '@type': 'Brand', name: 'YuktriX' },
  url: SITE_URL,
}

const headScripts: Array<Record<string, unknown>> = [
  {
    type: 'application/ld+json',
    innerHTML: JSON.stringify(orgSchema),
  },
  {
    type: 'application/ld+json',
    innerHTML: JSON.stringify(appSchema),
  },
]

if (GA4_ID) {
  headScripts.unshift(
    {
      src: `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`,
      async: true,
    },
    {
      innerHTML: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA4_ID}',{anonymize_ip:true});`,
    },
  )
}

export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: ['@netlify/nuxt', '@nuxtjs/google-fonts', '@nuxtjs/tailwindcss', '@nuxtjs/sitemap'],
  compatibilityDate: '2026-02-23',
  googleFonts: {
    families: {
      Inter: [300, 400, 500, 600, 700],
      'Space+Grotesk': [400, 500, 600, 700],
    },
  },
  runtimeConfig: {
    public: {
      siteUrl: SITE_URL,
      ga4Id: GA4_ID,
      whatsappNumber: WHATSAPP_NUMBER,
      demoVideoId: DEMO_VIDEO_ID,
    },
  },
  site: {
    url: SITE_URL,
    name: 'YuktriX',
  },
  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    autoLastmod: true,
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'YuktriX — Self-Hosted Trading ERP | Trading System Architecture for Indian Markets',
      meta: [
        { name: 'description', content: 'Build, validate, and execute trading strategies with YuktriX — a self-hosted Trading ERP covering the full lifecycle from capital planning to continuous improvement. One-time cost. Your data stays yours.' },
        { name: 'keywords', content: 'trading ERP, self-hosted trading platform, algo trading India, ICT trading software, backtesting platform, quantitative trading, Upstox API, AngelOne integration, trading system architecture' },
        { name: 'theme-color', content: '#090a0a' },
        { name: 'author', content: 'YuktriX' },
        { property: 'og:site_name', content: 'YuktriX' },
        { property: 'og:title', content: 'YuktriX — Self-Hosted Trading ERP' },
        { property: 'og:description', content: 'Build, validate, and execute trading strategies with YuktriX — a self-hosted Trading ERP covering the full lifecycle from capital planning to continuous improvement.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: SITE_URL },
        { property: 'og:image', content: `${SITE_URL}/og-image.png` },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'YuktriX — Self-Hosted Trading ERP' },
        { property: 'og:locale', content: 'en_IN' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:site', content: '@yuktrix' },
        { name: 'twitter:title', content: 'YuktriX — Self-Hosted Trading ERP' },
        { name: 'twitter:description', content: 'From trading idea to validated, execution-ready system.' },
        { name: 'twitter:image', content: `${SITE_URL}/og-image.png` },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'canonical', href: SITE_URL },
      ],
      script: headScripts,
    },
  },
  css: ['~/assets/css/main.css', '~/assets/css/fonts.css'],
})
