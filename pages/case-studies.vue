<template>
  <div class="bg-[#cdcfd1] min-h-screen font-sans selection:bg-[#db961f] selection:text-black overflow-x-hidden">

    <section class="relative pt-32 pb-20 bg-[#090a0a] overflow-hidden">
      <div class="absolute inset-0 z-0">
        <div class="absolute top-0 right-0 w-[600px] h-[600px] bg-[#db961f]/8 blur-[120px] rounded-full pointer-events-none"></div>
      </div>
      <div class="container mx-auto px-6 max-w-4xl relative z-10">
        <p class="text-[10px] font-mono font-bold text-[#db961f] uppercase tracking-[0.3em] mb-5">Case Studies</p>
        <h1 class="text-5xl md:text-6xl font-display font-bold text-white tracking-tight leading-[1.05] mb-6">
          Real systems.<br /><span class="text-transparent bg-clip-text bg-gradient-to-r from-[#db961f] to-[#FEE337]">Real numbers.</span>
        </h1>
        <p class="text-white/55 max-w-xl font-light">
          Anonymized engagements showing what changed when traders moved from spreadsheets and discretionary rules to a structured, self-hosted system.
        </p>
      </div>
    </section>

    <section class="py-20 -mt-10 bg-[#cdcfd1] rounded-t-[3rem] relative z-10 shadow-[0_-20px_50px_rgba(0,0,0,0.1)]">
      <div class="container mx-auto px-6 max-w-5xl space-y-12">

        <article
          v-for="cs in caseStudies"
          :key="cs.slug"
          class="bg-white rounded-3xl border border-[#090a0a]/5 overflow-hidden shadow-sm hover:shadow-lg transition-all"
          data-aos="fade-up"
        >
          <div class="grid md:grid-cols-5 gap-0">
            <div class="md:col-span-2 bg-[#090a0a] p-8 md:p-10 flex flex-col justify-between">
              <div>
                <p class="text-[10px] font-mono font-bold text-[#db961f] uppercase tracking-[0.3em] mb-3">{{ cs.tag }}</p>
                <h2 class="text-2xl md:text-3xl font-display font-bold text-white leading-tight tracking-tight">{{ cs.title }}</h2>
              </div>
              <dl class="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-white/10">
                <div v-for="m in cs.metrics" :key="m.label">
                  <dt class="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">{{ m.label }}</dt>
                  <dd class="text-2xl font-display font-bold text-[#db961f] mt-1">{{ m.value }}</dd>
                </div>
              </dl>
            </div>
            <div class="md:col-span-3 p-8 md:p-10 space-y-5 text-[#090a0a]/75 leading-relaxed font-light">
              <div>
                <h3 class="text-xs font-mono font-bold text-[#090a0a]/50 uppercase tracking-[0.3em] mb-2">Problem</h3>
                <p>{{ cs.problem }}</p>
              </div>
              <div>
                <h3 class="text-xs font-mono font-bold text-[#090a0a]/50 uppercase tracking-[0.3em] mb-2">YuktriX Solution</h3>
                <p>{{ cs.solution }}</p>
              </div>
              <div>
                <h3 class="text-xs font-mono font-bold text-[#090a0a]/50 uppercase tracking-[0.3em] mb-2">Results</h3>
                <ul class="list-disc pl-5 space-y-1.5">
                  <li v-for="r in cs.results" :key="r">{{ r }}</li>
                </ul>
              </div>
            </div>
          </div>
        </article>

        <div class="text-center pt-6">
          <button @click="openCta('Schedule Strategy Assessment')" class="inline-flex items-center gap-3 px-10 py-4 bg-[#090a0a] text-white font-bold rounded-xl hover:bg-[#db961f] hover:text-[#090a0a] transition-all shadow-2xl">
            Schedule Strategy Assessment
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
          </button>
        </div>

      </div>
    </section>

    <RegistrationModal />
  </div>
</template>

<script setup>
import { useRegistration } from "~/composables/useRegistration";
import { useSeo } from "~/composables/useSeo";
import { useAnalytics } from "~/composables/useAnalytics";

useSeo({
  title: "Case Studies — YuktriX Trading ERP",
  description:
    "Anonymized engagements: discretionary options trader, prop desk, and HNI quant moving from spreadsheets to a structured, self-hosted trading system.",
  path: "/case-studies",
});

const { openRegistrationModal } = useRegistration();
const { trackCta } = useAnalytics();
const openCta = (label) => { trackCta(label, "case_studies"); openRegistrationModal(); };

const caseStudies = [
  {
    slug: "discretionary-options-trader",
    tag: "Independent · Options",
    title: "From discretionary options to a rule-based, journaled system",
    metrics: [
      { label: "Capital", value: "₹40L" },
      { label: "Time saved / wk", value: "8 hrs" },
      { label: "Drawdown reduction", value: "−42%" },
      { label: "Tooling cost", value: "−₹38K/yr" },
    ],
    problem:
      "An independent options trader running ₹40L of personal capital across Bank Nifty weeklies. Strategies were 80% discretionary, journaling was a Notion mess, and risk was sized by feel. After three drawdown events in six months, position sizing had clearly broken.",
    solution:
      "We formalized two of his three strategies into rule-based playbooks, built a multi-regime backtest harness, wired the pre-trade checklist to a daily Telegram nudge, and connected execution to AngelOne. The trade journal auto-tags every fill with strategy, regime, and emotional state.",
    results: [
      "Daily debrief now grades discipline, not just P&L. Three-month rolling discipline score jumped from 62% to 88%.",
      "Max drawdown across the journaled strategies dropped 42% in the first quarter post-deployment.",
      "Replaced four paid tools (chart subscription, journal app, scanner, signals service). Net tooling cost down ~₹38K/yr.",
    ],
  },
  {
    slug: "prop-desk-attribution",
    tag: "Prop Desk · Equities",
    title: "Strategy attribution and a real board review for a 5-trader prop desk",
    metrics: [
      { label: "Strategies", value: "11" },
      { label: "Capital", value: "₹3.2Cr" },
      { label: "Cost audit savings", value: "₹14L/yr" },
      { label: "Review cadence", value: "Weekly" },
    ],
    problem:
      "A small prop desk with 5 traders was running 11 concurrent strategies and could not attribute P&L cleanly. Aggregate numbers looked fine; per-strategy economics were a mystery. The desk lead wanted board-grade weekly reviews without standing up a fund-grade platform.",
    solution:
      "Deployed the YuktriX board-review module on a self-hosted VPS. Per-strategy attribution, broker cost audit, slippage analysis, and risk utilization charts. Live execution via Upstox with a kill-switch and daily cost reconciliation.",
    results: [
      "Killed three negative-expectancy strategies in the first month based on attribution. Capital reallocated to two top performers.",
      "Cost audit found ~₹14L/yr in avoidable brokerage and slippage from sub-optimal order types and venues.",
      "Weekly board review now takes 35 min instead of half a day — and is actually based on data.",
    ],
  },
  {
    slug: "hni-quant-research",
    tag: "HNI · Multi-Strategy",
    title: "An HNI quant builds a research-to-live pipeline he actually trusts",
    metrics: [
      { label: "AUM", value: "₹1.6Cr" },
      { label: "R&D cycle", value: "−65%" },
      { label: "Strategies live", value: "4" },
      { label: "Cloud spend", value: "₹0" },
    ],
    problem:
      "An HNI with a quant background was running four strategies on a fragile Python notebook stack. Each backtest meant manually pulling data, re-fitting parameters, and hoping the live execution matched. Anxiety, not edge, was driving most of his decisions.",
    solution:
      "Engineered a clean research-to-live pipeline: shared feature store, deterministic backtest engine, approval gate enforcing Sharpe ≥ 1.0 and max drawdown ≤ 15%, paper-trade soak period, then promotion to live. All running on his own server with the local Ollama model handling journal analysis.",
    results: [
      "R&D cycle from idea to live shrunk by 65% — about 6 weeks down to 2.",
      "Approval gate caught two over-fit candidates that would have been deployed under the old workflow.",
      "Cloud and SaaS spend went to zero. Self-hosted, fully private, no third-party data leakage.",
    ],
  },
];
</script>
