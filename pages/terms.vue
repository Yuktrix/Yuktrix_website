<template>
  <div>
    <header class="bg-tint py-14 sm:py-20"><div class="wrap max-w-4xl"><h1>Terms of Service</h1><p class="mt-4 text-soft">Last updated {{ lastUpdated }}</p></div></header>
    <div class="legal wrap max-w-4xl py-12 sm:py-16">
      <section>
<h2>Service description</h2>
            <p>Yuktrix is a self-hosted Trading ERP and a set of consulting engagements that help traders structure, validate, and execute their own strategies. The platform is delivered as software you deploy on your own infrastructure.</p>
      </section>
      <section>
<h2>No trading signals or financial advice</h2>
            <p><strong>Yuktrix does not provide trading signals, stock tips, or trade recommendations under any circumstances.</strong> Nothing on this site or in our engagements constitutes investment, financial, legal, or tax advice. All trading decisions, capital allocation, and execution are entirely your responsibility. Past performance is not indicative of future results. You can lose money, including all of your capital, trading securities or derivatives.</p>
      </section>
      <section>
<h2>Self-hosted responsibility</h2>
            <p>The Yuktrix platform runs on infrastructure that you control (your VPS, your broker accounts, your data feeds). You are responsible for: hosting, security, broker integrations, regulatory compliance (including any algo trading approvals required by SEBI or your exchange), and the operational soundness of any strategies you deploy. We provide the system; you operate it.</p>
      </section>
      <section>
<h2>Engagements & payment</h2>
            <ul>
              <li>Engagement scope, deliverables, and pricing are confirmed in a written proposal before any work begins.</li>
              <li>Payments are typically structured as a deposit at engagement start with the balance on milestone delivery.</li>
              <li>The platform itself is sold as a one-time license. Bug fixes and minor patches for one year are included; new features and major versions are priced separately.</li>
            </ul>
      </section>
      <section>
<h2>Intellectual property</h2>
            <p>The Yuktrix platform, methodology, documentation, and brand are owned by Yuktrix. Strategies you build using the platform are <em>yours</em>. We do not claim, audit, or use your strategy logic, journal entries, or trading data.</p>
      </section>
      <section>
<h2>Limitation of liability</h2>
            <p>To the maximum extent permitted by law, Yuktrix is not liable for any direct, indirect, incidental, consequential, or special damages arising from your use of the platform or our engagements, including but not limited to trading losses, missed opportunities, broker outages, data feed errors, or third-party service failures. Our aggregate liability is limited to the amount you paid us in the twelve months preceding the event giving rise to the claim.</p>
      </section>
      <section>
<h2>Governing law</h2>
            <p>These terms are governed by the laws of India. Any dispute will be subject to the exclusive jurisdiction of the courts in Chennai, Tamil Nadu.</p>
      </section>
      <section>
<h2>Contact</h2>
            <p>Questions about these terms: <a href="mailto:ceo@yuktrix.org">ceo@yuktrix.org</a>.</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { useSeo } from "~/composables/useSeo";

useSeo({
  title: "Terms of Service | Yuktrix",
  description:
    "Service description, no-signals disclaimer, self-hosted responsibility, payment terms, IP, limitation of liability, and governing law for Yuktrix.",
  path: "/terms",
});

const lastUpdated = "April 28, 2026";
</script>
