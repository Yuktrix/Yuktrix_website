<template>
  <a
    v-if="href"
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat with YuktriX on WhatsApp"
    class="fixed bottom-6 right-6 z-[120] w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(37,211,102,0.45)] hover:scale-110 transition-transform"
    @click="trackCta('WhatsApp', 'floating')"
  >
    <svg class="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.516-1.146-1.29-1.46-1.963a.426.426 0 0 1-.073-.215c0-.33.99-.945.99-1.49 0-.143-.73-2.09-.832-2.335-.143-.372-.214-.487-.6-.487-.187 0-.36-.043-.53-.043-.302 0-.53.115-.746.315-.688.645-1.03 1.318-1.044 2.247v.13c-.014.99.472 1.977 1.073 2.748 1.214 1.55 2.643 2.91 4.243 4.024.515.36 1.388.93 1.973 1.144.41.15.832.215 1.276.215.732 0 1.547-.222 2.105-.722.345-.308.567-.726.567-1.196 0-.215-.058-.402-.144-.6-.187-.42-2.193-1.45-2.45-1.45zM12.05 21.785a9.84 9.84 0 0 1-5.027-1.376l-.36-.214-3.74.98 1-3.648-.234-.375a9.86 9.86 0 0 1-1.51-5.227c0-5.443 4.43-9.873 9.872-9.873A9.847 9.847 0 0 1 21.92 11.92c-.001 5.443-4.431 9.866-9.871 9.866zm0-21.785C5.495 0 .16 5.336.16 11.892c0 2.096.547 4.142 1.587 5.945L0 24l6.335-1.652a11.882 11.882 0 0 0 5.715 1.455h.005c6.555 0 11.89-5.335 11.892-11.89C23.95 5.337 18.612.001 12.05.001z"/>
    </svg>
  </a>
</template>

<script setup>
import { computed } from "vue";
import { useAnalytics } from "~/composables/useAnalytics";

const config = useRuntimeConfig();
const { trackCta } = useAnalytics();
const href = computed(() => {
  const num = config.public.whatsappNumber;
  if (!num) return "";
  return `https://wa.me/${num}?text=${encodeURIComponent("Hi, I visited yuktrix.in and would like to learn more.")}`;
});
</script>
