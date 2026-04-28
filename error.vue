<template>
  <NuxtLayout>
    <div class="bg-[#090a0a] min-h-[80vh] flex items-center justify-center px-6 py-32 relative overflow-hidden">
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[radial-gradient(circle_at_50%_0%,_rgba(219,150,31,0.18),transparent_65%)] pointer-events-none"></div>

      <div class="relative z-10 max-w-xl text-center">
        <p class="text-[10px] font-mono font-bold text-[#db961f] uppercase tracking-[0.3em] mb-5">
          {{ statusCode }} · {{ statusLabel }}
        </p>
        <h1 class="text-7xl md:text-9xl font-display font-bold leading-none tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#db961f] to-[#FEE337] mb-6">
          {{ statusCode }}
        </h1>
        <h2 class="text-2xl md:text-3xl font-display font-bold text-white tracking-tight mb-4">{{ headline }}</h2>
        <p class="text-white/55 font-light leading-relaxed mb-10 max-w-md mx-auto">
          {{ message }}
        </p>

        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <NuxtLink
            to="/"
            class="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#db961f] text-[#090a0a] font-bold rounded-xl hover:bg-[#FEE337] transition-all"
          >
            Back to home
          </NuxtLink>
          <button
            @click="onCta"
            class="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white/5 border border-white/10 text-white/80 font-medium rounded-xl hover:bg-white/10 transition-all"
          >
            Schedule Strategy Assessment
          </button>
        </div>

        <div class="mt-12 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
          <NuxtLink v-for="link in helpLinks" :key="link.to" :to="link.to" class="text-xs text-white/45 hover:text-[#db961f] transition-colors">
            <span class="block text-[10px] font-mono uppercase tracking-[0.2em] text-white/30 mb-1">{{ link.label }}</span>
            <span>{{ link.title }}</span>
          </NuxtLink>
        </div>
      </div>
    </div>
    <RegistrationModal />
  </NuxtLayout>
</template>

<script setup>
import { computed } from "vue";
import { useRegistration } from "~/composables/useRegistration";
import { useAnalytics } from "~/composables/useAnalytics";

const props = defineProps({
  error: { type: Object, default: () => ({ statusCode: 404, message: "Page not found" }) },
});

const { openRegistrationModal } = useRegistration();
const { trackCta } = useAnalytics();
const onCta = () => { trackCta("Schedule Strategy Assessment", "404"); openRegistrationModal(); };

const statusCode = computed(() => props.error?.statusCode || 404);
const statusLabel = computed(() =>
  statusCode.value === 404 ? "Not found" : statusCode.value >= 500 ? "Server error" : "Error",
);
const headline = computed(() =>
  statusCode.value === 404
    ? "This page never made it past the approval gate."
    : "Something broke on our side.",
);
const message = computed(() =>
  statusCode.value === 404
    ? "The page you’re looking for isn’t here. Maybe it moved, maybe it never existed. Either way, here are some places that do."
    : "Try refreshing, or head back home. If this keeps happening, ping us at ceo@yuktrix.org.",
);

const helpLinks = [
  { label: "Start", title: "The platform", to: "/tools" },
  { label: "Read", title: "Research blog", to: "/blog" },
  { label: "Pricing", title: "Engagements", to: "/services" },
  { label: "Help", title: "FAQ", to: "/faq" },
];
</script>
