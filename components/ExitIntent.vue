<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="visible" class="fixed inset-0 z-[180] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-[#090a0a]/80 backdrop-blur-sm" @click="dismiss"></div>
        <div class="relative max-w-md w-full bg-white rounded-2xl shadow-2xl border border-[#090a0a]/10 overflow-hidden">
          <button
            @click="dismiss"
            class="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#090a0a]/5 hover:bg-[#090a0a]/10 flex items-center justify-center text-[#090a0a]/50 hover:text-[#090a0a]"
            aria-label="Close"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          <div class="p-7">
            <div class="flex items-center gap-2 mb-3">
              <span class="w-2 h-2 rounded-full bg-[#db961f] animate-pulse"></span>
              <span class="text-[10px] font-mono font-semibold uppercase tracking-[0.3em] text-[#090a0a]/40">Free Guide</span>
            </div>
            <h3 class="text-2xl font-display font-bold text-[#090a0a] tracking-tight mb-2">
              Before you go &mdash; <span class="text-[#db961f]">grab the playbook</span>.
            </h3>
            <p class="text-[#090a0a]/55 text-sm font-light leading-relaxed mb-5">
              <strong>5 Mistakes Algo Traders Make with Backtesting</strong> &mdash; the exact pitfalls that turn promising backtests into losing live systems. Free PDF, no spam.
            </p>
            <div v-if="status === 'ok'" class="text-sm text-green-600 font-semibold py-3">
              ✓ Sent. Check your inbox in a couple of minutes.
            </div>
            <form v-else @submit.prevent="submit" class="space-y-3">
              <input
                v-model="email"
                type="email"
                required
                placeholder="you@firm.com"
                class="w-full px-4 py-3 bg-[#fafafa] border border-[#090a0a]/10 rounded-xl text-[#090a0a] placeholder-[#090a0a]/30 focus:outline-none focus:border-[#db961f] text-sm"
              />
              <button
                type="submit"
                :disabled="status === 'submitting'"
                class="w-full px-5 py-3 bg-[#090a0a] text-white font-bold rounded-xl hover:bg-[#db961f] hover:text-[#090a0a] transition-all disabled:opacity-60 text-sm"
              >
                <span v-if="status !== 'submitting'">Send me the guide</span>
                <span v-else>Sending&hellip;</span>
              </button>
              <p v-if="status === 'error'" class="text-xs text-red-500">Something went wrong. Try again or email ceo@yuktrix.org.</p>
            </form>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useAnalytics } from "~/composables/useAnalytics";

const STORAGE_KEY = "yuktrix_exit_intent_seen_v1";
const INACTIVITY_MS = 45_000;

const visible = ref(false);
const email = ref("");
const status = ref(""); // "" | submitting | ok | error
const { track } = useAnalytics();

let inactivityTimer = null;
let mouseLeaveHandler = null;
let scrollResetHandler = null;
let mouseMoveHandler = null;
let triggered = false;

const seen = () => {
  if (typeof window === "undefined") return true;
  try { return window.localStorage.getItem(STORAGE_KEY) === "1"; } catch { return false; }
};
const markSeen = () => {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(STORAGE_KEY, "1"); } catch {}
};

const trigger = (source) => {
  if (triggered || seen()) return;
  triggered = true;
  visible.value = true;
  track("exit_intent_shown", { source });
};

const dismiss = () => {
  visible.value = false;
  markSeen();
  track("exit_intent_dismissed");
};

const submit = async () => {
  if (!email.value) return;
  status.value = "submitting";
  try {
    track("lead_magnet_signup", { source: "exit_intent" });
    await fetch("/.netlify/functions/register", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        name: "Lead Magnet Signup",
        email: email.value,
        phone: "Not provided",
        represent: "Lead Magnet",
        approach: "Lead Magnet",
        objective: "Backtesting Mistakes Guide",
        lookingFor: "Lead Magnet",
        build: "Lead Magnet",
        pageUrl: typeof window !== "undefined" ? window.location.href : "",
        userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
      }).toString(),
    });
    status.value = "ok";
    markSeen();
  } catch {
    status.value = "error";
  }
};

const resetInactivity = () => {
  if (inactivityTimer) clearTimeout(inactivityTimer);
  inactivityTimer = setTimeout(() => trigger("inactivity"), INACTIVITY_MS);
};

onMounted(() => {
  if (typeof window === "undefined" || seen()) return;

  mouseLeaveHandler = (e) => {
    if (e.clientY <= 0) trigger("mouseleave");
  };
  document.documentElement.addEventListener("mouseleave", mouseLeaveHandler);

  mouseMoveHandler = () => resetInactivity();
  scrollResetHandler = () => resetInactivity();
  document.addEventListener("mousemove", mouseMoveHandler, { passive: true });
  document.addEventListener("scroll", scrollResetHandler, { passive: true });
  resetInactivity();
});

onBeforeUnmount(() => {
  if (inactivityTimer) clearTimeout(inactivityTimer);
  if (mouseLeaveHandler)
    document.documentElement.removeEventListener("mouseleave", mouseLeaveHandler);
  if (mouseMoveHandler) document.removeEventListener("mousemove", mouseMoveHandler);
  if (scrollResetHandler) document.removeEventListener("scroll", scrollResetHandler);
});
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
