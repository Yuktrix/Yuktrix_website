import { defineSitemapEventHandler } from '#imports'
import type { SitemapUrlInput } from '#sitemap/types'

const STATIC_PAGES: SitemapUrlInput[] = [
  { loc: '/', priority: 1.0, changefreq: 'weekly' },
  { loc: '/about', priority: 0.7, changefreq: 'monthly' },
  { loc: '/services', priority: 0.9, changefreq: 'monthly' },
  { loc: '/tools', priority: 0.8, changefreq: 'monthly' },
  { loc: '/demo', priority: 0.8, changefreq: 'monthly' },
  { loc: '/faq', priority: 0.6, changefreq: 'monthly' },
  { loc: '/blog', priority: 0.7, changefreq: 'weekly' },
  { loc: '/case-studies', priority: 0.6, changefreq: 'monthly' },
  { loc: '/privacy', priority: 0.3, changefreq: 'yearly' },
  { loc: '/terms', priority: 0.3, changefreq: 'yearly' },
]

const PUBLISHED_BLOG_SLUGS = [
  'trend-following-model',
  'order-execution-secrets',
  'brain-hates-stop-losses',
  'why-markets-move',
  'market-living-system',
]

export default defineSitemapEventHandler(() => {
  const blogUrls: SitemapUrlInput[] = PUBLISHED_BLOG_SLUGS.map((slug) => ({
    loc: `/blog/${slug}`,
    priority: 0.6,
    changefreq: 'monthly',
  }))
  return [...STATIC_PAGES, ...blogUrls]
})
