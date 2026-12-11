import { defineSitemapEventHandler } from '#imports'
import { projects } from '~/data/projects'
import { services } from '~/data/services'
import cards from '~/data/strategies/list.json'
import { tools } from '~/data/tools'
import { useBlogPosts } from '~/composables/useBlogPosts'

export default defineSitemapEventHandler(() => [
  '/', '/services', '/projects', '/strategies', '/tools', '/contact', '/about', '/blog', '/faq', '/privacy', '/terms',
  ...services.map((s) => `/services/${s.slug}`),
  ...cards.map((c) => `/strategies/${c.slug}`),
  ...tools.map((t) => `/tools/${t.slug}`),
  ...projects.map((p) => `/projects/${p.slug}`),
  ...Object.keys(useBlogPosts().blogPosts).map((slug) => `/blog/${slug}`),
].map((loc) => ({ loc })))
