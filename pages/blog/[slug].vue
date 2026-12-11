<template>
  <article>
    <header class="bg-tint py-14 sm:py-20">
      <div class="wrap max-w-4xl">
        <NuxtLink to="/blog" class="link inline-flex min-h-[2.75rem] items-center">{{ copy.blog.back }}</NuxtLink>
        <h1 class="mt-4 !text-[clamp(2rem,1.4rem+2.4vw,3.5rem)]">{{ post.title }}</h1>
        <p class="lead mt-5 text-soft">{{ post.excerpt }}</p>
        <p class="mt-5 text-[0.9375rem] text-soft">{{ post.author.name }}, {{ post.date }}, {{ post.readTime }}</p>
      </div>
    </header>
    <div class="wrap max-w-4xl py-12 sm:py-16">
      <img :src="post.featuredImage" alt="" class="mb-10 aspect-[2/1] w-full rounded-panel bg-tint object-contain">
      <div class="prose-y grid gap-6 text-lg leading-relaxed">
        <template v-for="(b, i) in post.content" :key="i">
          <p v-if="b.type === 'paragraph'" class="max-w-[66ch]">{{ b.text }}</p>
          <h2 v-else-if="b.type === 'heading' || b.type === 'subheading'" class="mt-6 !text-3xl">{{ b.text }}</h2>
          <ul v-else-if="b.type === 'list'" class="max-w-[66ch] list-disc pl-6"><li v-for="x in b.items" :key="x">{{ x }}</li></ul>
          <dl v-else-if="b.type === 'numbered'" class="max-w-[66ch]">
            <div v-for="x in b.items" :key="x.title" class="border-t border-line py-5"><dt class="text-xl font-semibold">{{ x.title }}</dt><dd class="mt-1.5 text-soft">{{ x.text }}</dd></div>
          </dl>
          <blockquote v-else-if="b.type === 'quote'" class="wide my-4 max-w-[24ch] text-3xl font-semibold leading-tight text-iris sm:text-4xl">{{ b.text }}</blockquote>
          <aside v-else-if="b.type === 'callout'" class="rounded-panel bg-sandal p-7 sm:p-9"><p class="text-xl font-semibold">{{ b.title }}</p><p class="mt-2">{{ b.text }}</p></aside>
        </template>
      </div>
      <p class="mt-12 border-t border-line pt-8"><NuxtLink to="/contact" class="btn-go">{{ copy.nav.book }}</NuxtLink></p>
    </div>
    <section class="section bg-tint">
      <div class="wrap">
        <h2>{{ copy.blog.more }}</h2>
        <div class="mt-8 grid gap-8 sm:grid-cols-3">
          <NuxtLink v-for="p in more" :key="p.slug" :to="`/blog/${p.slug}`" class="group">
            <img :src="p.featuredImage" alt="" loading="lazy" class="aspect-[16/9] w-full rounded-2xl bg-page object-contain">
            <span class="mt-4 block text-lg font-semibold leading-snug underline-offset-4 group-hover:underline">{{ p.title }}</span>
          </NuxtLink>
        </div>
      </div>
    </section>
  </article>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { useBlogPosts } from '~/composables/useBlogPosts'
import { useSeo } from '~/composables/useSeo'

interface Block { type: string; text?: string; title?: string; items?: any[] }
interface Post { slug: string; title: string; excerpt: string; category: string; date: string; readTime: string; featuredImage: string; author: { name: string }; content: Block[] }

const all = Object.values(useBlogPosts().blogPosts) as unknown as Post[]
const found = all.find((p) => p.slug === useRoute().params.slug)
if (!found) throw createError({ statusCode: 404, fatal: true })
const post = found
const more = all.filter((p) => p !== post).slice(0, 3)
const site = String(useRuntimeConfig().public.siteUrl).replace(/\/$/, '')
const published = new Date(`${post.date} 09:00 GMT+0530`).toISOString()

useSeo({ title: `${post.title} | Yuktrix`, description: post.excerpt, path: `/blog/${post.slug}`, type: 'article', article: { publishedTime: published, author: post.author.name, section: post.category } })
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.excerpt, datePublished: published, image: `${site}/og-image.png`, author: { '@type': 'Organization', name: 'Yuktrix' }, publisher: { '@type': 'Organization', name: 'Yuktrix', logo: { '@type': 'ImageObject', url: `${site}/logo.png` } } }),
  }],
})
</script>
