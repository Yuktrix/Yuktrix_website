import { defineSitemapEventHandler } from '#imports'
import { businesses } from '~/data/businesses'
import { projects } from '~/data/projects'
import { services } from '~/data/services'
import cards from '~/data/strategies/list.json'
import { tools } from '~/data/tools'
import { useBlogPosts } from '~/composables/useBlogPosts'

export default defineSitemapEventHandler(() => [
  '/', '/assistant', '/services', '/projects', '/strategies', '/tools', '/contact', '/about', '/blog', '/faq', '/privacy', '/terms',
  ...businesses.map((b) => `/business/${b.slug}`),
  ...services.map((s) => `/services/${s.slug}`),
  ...cards.map((c) => `/strategies/${c.slug}`),
  ...tools.map((t) => `/tools/${t.slug}`),
  ...projects.map((p) => `/projects/${p.slug}`),
  ...Object.keys(useBlogPosts().blogPosts).map((slug) => `/blog/${slug}`),
].map((loc) => ({ loc })))
