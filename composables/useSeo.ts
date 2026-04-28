type SeoOptions = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  article?: {
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    section?: string;
    tags?: string[];
  };
};

export const useSeo = (opts: SeoOptions) => {
  const config = useRuntimeConfig();
  const siteUrl = String(config.public.siteUrl || 'https://yuktrix.in').replace(/\/$/, '');
  const url = `${siteUrl}${opts.path.startsWith('/') ? opts.path : `/${opts.path}`}`;
  const image = opts.image || `${siteUrl}/og-image.png`;

  const meta: Array<Record<string, string>> = [
    { name: 'description', content: opts.description },
    { property: 'og:title', content: opts.title },
    { property: 'og:description', content: opts.description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: image },
    { property: 'og:type', content: opts.type || 'website' },
    { name: 'twitter:title', content: opts.title },
    { name: 'twitter:description', content: opts.description },
    { name: 'twitter:image', content: image },
    { name: 'twitter:card', content: 'summary_large_image' },
  ];

  if (opts.article) {
    if (opts.article.publishedTime)
      meta.push({ property: 'article:published_time', content: opts.article.publishedTime });
    if (opts.article.modifiedTime)
      meta.push({ property: 'article:modified_time', content: opts.article.modifiedTime });
    if (opts.article.author)
      meta.push({ property: 'article:author', content: opts.article.author });
    if (opts.article.section)
      meta.push({ property: 'article:section', content: opts.article.section });
    (opts.article.tags || []).forEach((t) =>
      meta.push({ property: 'article:tag', content: t }),
    );
  }

  useHead({
    title: opts.title,
    meta,
    link: [{ rel: 'canonical', href: url }],
  });
};
