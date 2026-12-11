<template>
  <div>
    <ShapeHero :title="t.title" :lead="t.lead" />
    <section class="section">
      <div class="wrap grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink v-for="(p, i) in posts" :key="p.slug" :to="`/blog/${p.slug}`" class="group" :class="i === 0 && 'sm:col-span-2 lg:grid lg:col-span-3 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:gap-12'">
          <span class="block aspect-[16/9] overflow-hidden rounded-panel bg-tint"><img :src="p.featuredImage" alt="" loading="lazy" class="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.05]"></span>
          <span class="mt-5 block lg:mt-5">
            <span class="block text-[0.9375rem] text-soft">{{ p.date }}, {{ p.readTime }}</span>
            <span class="mt-2 block font-semibold leading-snug underline-offset-4 group-hover:underline" :class="i === 0 ? 'text-2xl sm:text-4xl' : 'text-xl'">{{ p.title }}</span>
            <span class="mt-2 block text-soft">{{ p.excerpt }}</span>
          </span>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { useBlogPosts } from '~/composables/useBlogPosts'
import { useSeo } from '~/composables/useSeo'

const t = copy.blog
useSeo({ ...t.seo, path: '/blog' })
const posts = Object.values(useBlogPosts().blogPosts).sort((a, b) => +new Date(b.date) - +new Date(a.date))
</script>
