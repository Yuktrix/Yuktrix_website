import { defineEventHandler, setHeader, useRuntimeConfig } from '#imports'

type Post = {
  slug: string
  title: string
  excerpt: string
  category: string
  pubDate: string
}

const POSTS: Post[] = [
  {
    slug: 'trend-following-model',
    title: 'Inside a Trend-Following Model — The Simple Logic Behind a Pro Algorithm',
    excerpt:
      "Trend-following feels complicated. It isn't. Here's how a professional trend model actually works.",
    category: 'Quant Strategy & Algorithms',
    pubDate: 'Sat, 22 Nov 2025 09:00:00 +0530',
  },
  {
    slug: 'order-execution-secrets',
    title: "What Most Traders Don't Know About Order Execution",
    excerpt:
      "Your chart doesn't decide your profit. Your execution does. The hidden cost of market orders.",
    category: 'Execution',
    pubDate: 'Mon, 17 Nov 2025 09:00:00 +0530',
  },
  {
    slug: 'brain-hates-stop-losses',
    title: 'Why Your Brain Hates Stop-Losses',
    excerpt:
      'Your brain is designed to avoid pain — not manage risk. How quants solve emotional trading.',
    category: 'Trading Psychology',
    pubDate: 'Wed, 12 Nov 2025 09:00:00 +0530',
  },
  {
    slug: 'why-markets-move',
    title: 'Why Markets Move the Way They Move — The Real Story',
    excerpt:
      'Most traders think markets move because of news or indicators. Reality is simpler — and far more structured.',
    category: 'Market Structure',
    pubDate: 'Mon, 24 Nov 2025 09:00:00 +0530',
  },
  {
    slug: 'market-living-system',
    title: 'The Market Is a Living System — Learn to See It Like One',
    excerpt:
      'Most traders see charts. Quants see systems. How liquidity and institutions shape price.',
    category: 'Market Structure',
    pubDate: 'Wed, 19 Nov 2025 09:00:00 +0530',
  },
]

const escapeXml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const siteUrl = String(config.public.siteUrl || 'https://yuktrix.in').replace(/\/$/, '')

  const items = POSTS.map((p) => `
    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${siteUrl}/blog/${p.slug}</link>
      <guid isPermaLink="true">${siteUrl}/blog/${p.slug}</guid>
      <description>${escapeXml(p.excerpt)}</description>
      <category>${escapeXml(p.category)}</category>
      <pubDate>${p.pubDate}</pubDate>
    </item>`).join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>YuktriX Research</title>
    <link>${siteUrl}/blog</link>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Systemized trading and quantitative research from the YuktriX team.</description>
    <language>en-IN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>${items}
  </channel>
</rss>`

  setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
  return xml
})
