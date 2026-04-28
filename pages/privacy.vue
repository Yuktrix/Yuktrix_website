<template>
  <div class="bg-[#cdcfd1] min-h-screen font-sans selection:bg-[#db961f] selection:text-black">
    <section class="relative pt-32 pb-16 bg-[#090a0a] overflow-hidden">
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[radial-gradient(circle_at_50%_0%,_rgba(219,150,31,0.12),transparent_65%)] pointer-events-none"></div>
      <div class="container mx-auto px-6 max-w-3xl relative z-10">
        <p class="text-[10px] font-mono font-bold text-[#db961f] uppercase tracking-[0.3em] mb-4">Legal</p>
        <h1 class="text-5xl md:text-6xl font-display font-bold text-white tracking-tight">Privacy Policy</h1>
        <p class="text-white/45 mt-4 font-light">Last updated: {{ lastUpdated }}</p>
      </div>
    </section>

    <section class="py-16 -mt-8 bg-[#cdcfd1] rounded-t-[3rem] relative z-10 shadow-[0_-20px_50px_rgba(0,0,0,0.1)]">
      <div class="container mx-auto px-6 max-w-3xl prose-block">
        <div class="space-y-10 text-[#090a0a]/80 font-light leading-relaxed text-[15px]">

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Who we are</h2>
            <p>YuktriX (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) builds self-hosted trading infrastructure. This privacy policy explains what data we collect when you use our website at yuktrix.in, why, and what we do with it.</p>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Data we collect</h2>
            <ul class="list-disc pl-5 space-y-2">
              <li><strong>Form submissions.</strong> When you submit a strategy assessment form, we collect your name, email, WhatsApp number, profile (independent trader, HNI, prop desk, etc.), strategy maturity, optional setup notes, and what you&rsquo;re looking for. This is stored in a private Google Sheet that we maintain.</li>
              <li><strong>Newsletter signups.</strong> Just your email address.</li>
              <li><strong>Lead-magnet signups.</strong> Just your email address.</li>
              <li><strong>Analytics.</strong> If enabled, we use Google Analytics 4 with IP anonymization to understand traffic patterns. We do not collect personally identifying information through analytics.</li>
            </ul>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">How we use your data</h2>
            <ul class="list-disc pl-5 space-y-2">
              <li>To respond to your strategy assessment request and recommend the right engagement.</li>
              <li>To send you research, product updates, or content you opted into. You can unsubscribe at any time.</li>
              <li>To improve the site and its content.</li>
            </ul>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">What we do not do</h2>
            <ul class="list-disc pl-5 space-y-2">
              <li>We do not sell, rent, or share your data with third parties for marketing purposes.</li>
              <li>We do not run targeted advertising trackers on this site.</li>
              <li>We do not provide trading signals, tips, or recommendations &mdash; and we do not collect data for that purpose.</li>
            </ul>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Data retention</h2>
            <p>Submission records are retained as long as we have an active or potential engagement with you. You may request deletion at any time by emailing <a class="text-[#db961f] font-semibold hover:underline" href="mailto:ceo@yuktrix.org">ceo@yuktrix.org</a>.</p>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Subprocessors</h2>
            <p>We use a small number of third-party services to operate this site:</p>
            <ul class="list-disc pl-5 space-y-2">
              <li><strong>Netlify</strong> &mdash; hosting and serverless functions.</li>
              <li><strong>Google Workspace</strong> &mdash; storage of submission records (Google Sheets) and email delivery.</li>
              <li><strong>Resend</strong> (optional) &mdash; transactional autoresponder email.</li>
              <li><strong>Google Analytics 4</strong> (if enabled) &mdash; aggregated traffic analytics with IP anonymization.</li>
            </ul>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Indian IT Act / DPDP compliance</h2>
            <p>Our processing complies with the relevant provisions of the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023. You have the right to access, correct, and erase your personal data and to withdraw consent at any time.</p>
          </section>

          <section>
            <h2 class="text-2xl font-display font-bold text-[#090a0a] mb-3">Contact</h2>
            <p>Questions or requests: <a class="text-[#db961f] font-semibold hover:underline" href="mailto:ceo@yuktrix.org">ceo@yuktrix.org</a>.</p>
          </section>

        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useSeo } from "~/composables/useSeo";

useSeo({
  title: "Privacy Policy — YuktriX",
  description:
    "How YuktriX collects, uses, and protects your data. Form submissions, analytics, subprocessors, retention, and your rights under the IT Act and DPDP Act.",
  path: "/privacy",
});

const lastUpdated = "April 28, 2026";
</script>
