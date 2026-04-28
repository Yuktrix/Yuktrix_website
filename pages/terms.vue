<template>
  <div class="bg-[#cdcfd1] min-h-screen font-sans selection:bg-[#db961f] selection:text-black">
    <section class="relative pt-32 pb-16 bg-[#090a0a] overflow-hidden">
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[radial-gradient(circle_at_50%_0%,_rgba(219,150,31,0.12),transparent_65%)] pointer-events-none"></div>
      <div class="container mx-auto px-6 max-w-3xl relative z-10">
        <p class="text-[10px] font-mono font-bold text-[#db961f] uppercase tracking-[0.3em] mb-4">Legal</p>
        <h1 class="text-5xl md:text-6xl font-display font-bold text-white tracking-tight">Terms of Service</h1>
        <p class="text-white/45 mt-4 font-light">Last updated: {{ lastUpdated }}</p>
      </div>
    </section>

    <section class="py-16 -mt-8 bg-[#cdcfd1] rounded-t-[3rem] relative z-10 shadow-[0_-20px_50px_rgba(0,0,0,0.1)]">
      <div class="container mx-auto px-6 max-w-3xl">
        <div class="space-y-10 text-[#090a0a]/80 font-light leading-relaxed text-[15px]">

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Service description</h2>
            <p>YuktriX is a self-hosted Trading ERP and a set of consulting engagements that help traders structure, validate, and execute their own strategies. The platform is delivered as software you deploy on your own infrastructure.</p>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">No trading signals or financial advice</h2>
            <p><strong>YuktriX does not provide trading signals, stock tips, or trade recommendations under any circumstances.</strong> Nothing on this site or in our engagements constitutes investment, financial, legal, or tax advice. All trading decisions, capital allocation, and execution are entirely your responsibility. Past performance is not indicative of future results. You can lose money, including all of your capital, trading securities or derivatives.</p>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Self-hosted responsibility</h2>
            <p>The YuktriX platform runs on infrastructure that you control (your VPS, your broker accounts, your data feeds). You are responsible for: hosting, security, broker integrations, regulatory compliance (including any algo trading approvals required by SEBI or your exchange), and the operational soundness of any strategies you deploy. We provide the system; you operate it.</p>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Engagements & payment</h2>
            <ul class="list-disc pl-5 space-y-2">
              <li>Engagement scope, deliverables, and pricing are confirmed in a written proposal before any work begins.</li>
              <li>Payments are typically structured as a deposit at engagement start with the balance on milestone delivery.</li>
              <li>The platform itself is sold as a one-time license. Bug fixes and minor patches for one year are included; new features and major versions are priced separately.</li>
            </ul>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Intellectual property</h2>
            <p>The YuktriX platform, methodology, documentation, and brand are owned by YuktriX. Strategies you build using the platform are <em>yours</em>. We do not claim, audit, or use your strategy logic, journal entries, or trading data.</p>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Limitation of liability</h2>
            <p>To the maximum extent permitted by law, YuktriX is not liable for any direct, indirect, incidental, consequential, or special damages arising from your use of the platform or our engagements, including but not limited to trading losses, missed opportunities, broker outages, data feed errors, or third-party service failures. Our aggregate liability is limited to the amount you paid us in the twelve months preceding the event giving rise to the claim.</p>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Governing law</h2>
            <p>These terms are governed by the laws of India. Any dispute will be subject to the exclusive jurisdiction of the courts in Chennai, Tamil Nadu.</p>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Contact</h2>
            <p>Questions about these terms: <a class="text-[#db961f] font-semibold hover:underline" href="mailto:ceo@yuktrix.org">ceo@yuktrix.org</a>.</p>
          </section>

        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useSeo } from "~/composables/useSeo";

useSeo({
  title: "Terms of Service — YuktriX",
  description:
    "Service description, no-signals disclaimer, self-hosted responsibility, payment terms, IP, limitation of liability, and governing law for YuktriX.",
  path: "/terms",
});

const lastUpdated = "April 28, 2026";
</script>
