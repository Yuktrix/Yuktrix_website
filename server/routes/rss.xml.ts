import { defineEventHandler, setHeader, useRuntimeConfig } from '#imports'
import { useBlogPosts } from '~/composables/useBlogPosts'

interface Post { slug: string; title: string; excerpt: string; category: string; date: string }

const escapeXml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)

export default defineEventHandler((event) => {
  const site = String(useRuntimeConfig().public.siteUrl).replace(/\/$/, '')
  const posts = Object.values(useBlogPosts().blogPosts) as Post[]
  const items = posts.map((p) => `
    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${site}/blog/${p.slug}</link>
      <guid isPermaLink="true">${site}/blog/${p.slug}</guid>
      <description>${escapeXml(p.excerpt)}</description>
      <category>${escapeXml(p.category)}</category>
      <pubDate>${new Date(`${p.date} 09:00 GMT+0530`).toUTCString()}</pubDate>
    </item>`).join('')
  setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Yuktrix blog</title>
    <link>${site}/blog</link>
    <atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Notes on markets, strategy and trading psychology.</description>
    <language>en-IN</language>${items}
  </channel>
</rss>`
})
