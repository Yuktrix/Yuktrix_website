<template>
  <LeadSection source="Contact" :title="copy.form.pageTitle" heading="h1" />
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { useSeo } from '~/composables/useSeo'

useSeo({ ...copy.form.seo, path: '/contact' })
</script>
