<template>
  <div>
    <ShapeHero :title="project.line" :kicker="project.name" :badge="project.built ? t.built : t.ready" :shape="project.shape" :back="{ to: '/projects', label: t.back }">
      <a href="#start" class="btn-go">{{ project.built ? t.ctaBuilt : t.ctaReady }}</a>
    </ShapeHero>

    <section v-if="demo" class="section"><div class="wrap"><component :is="demo" /></div></section>

    <section class="section" :class="demo && 'bg-sandal'">
      <div class="wrap grid gap-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div>
          <h2 class="!text-2xl">{{ t.problem }}</h2>
          <p class="mt-4 max-w-[34ch] text-2xl font-medium leading-snug sm:text-[2rem]">{{ project.problem }}</p>
        </div>
        <div>
          <h2 class="!text-2xl">{{ t.inside }}</h2>
          <Ticks :items="project.inside" class="mt-3" />
          <p class="mt-4 border-t border-line pt-5"><span class="font-semibold">{{ t.fit }}</span> {{ project.fit }}</p>
        </div>
      </div>
    </section>

    <LeadSection :source="`Project: ${project.name}`" :preset="project.name" />

    <section class="section">
      <div class="wrap">
        <h2>{{ t.more }}</h2>
        <div class="mt-9 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"><ProjectCard v-for="p in more" :key="p.slug" :project="p" /></div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import { copy } from '~/data/copy'
import { findProject, projects } from '~/data/projects'
import { useSeo } from '~/composables/useSeo'
import AgentDemo from '~/components/demos/AgentDemo.vue'
import BoardDemo from '~/components/demos/BoardDemo.vue'
import TesterDemo from '~/components/demos/TesterDemo.vue'

const found = findProject(String(useRoute().params.slug))
if (!found) throw createError({ statusCode: 404, fatal: true })
const project = found
const t = copy.projects
useSeo({ title: `${project.name} | Yuktrix`, description: `${project.line} ${project.problem}`.slice(0, 155), path: `/projects/${project.slug}` })
const demos: Record<string, Component> = { 'honest-backtester': TesterDemo, 'whatsapp-sales-agent': AgentDemo, 'owners-dashboard': BoardDemo, 'collections-tracker': BoardDemo }
const demo = demos[project.slug]
const more = projects.filter((p) => p.cat === project.cat && p !== project).slice(0, 3)
</script>
