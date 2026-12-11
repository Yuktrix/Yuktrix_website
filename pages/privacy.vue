<template>
  <div>
    <header class="bg-tint py-14 sm:py-20"><div class="wrap max-w-4xl"><h1>Privacy Policy</h1><p class="mt-4 text-soft">Last updated {{ lastUpdated }}</p></div></header>
    <div class="legal wrap max-w-4xl py-12 sm:py-16">
      <section>
<h2>Who we are</h2>
            <p>Yuktrix (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) builds trading systems, AI and business software. This privacy policy explains what data we collect when you use our website at yuktrix.in, why, and what we do with it.</p>
      </section>
      <section>
<h2>Data we collect</h2>
            <ul>
              <li><strong>Forms.</strong> When you ask us to contact you, we collect your name, WhatsApp number and what you need help with, plus your email and any notes if you choose to add them. If you send us a result from the strategy stress test or lost hours calculator, we also keep the numbers you entered. This is stored in a private Google Sheet that we maintain.</li>
              <li><strong>Free tools.</strong> When you sign in to our free tools, we collect your name and your WhatsApp number, email or both, and store them in the same sheet. Your browser remembers them so you stay signed in. The numbers you type into the tools, and the trades in your journal, stay in your browser and are not sent to us, unless you send us a result.</li>
              <li><strong>Analytics.</strong> If enabled, we use Google Analytics 4 with IP anonymization to understand traffic patterns. We do not collect personally identifying information through analytics.</li>
            </ul>
      </section>
      <section>
<h2>How we use your data</h2>
            <ul>
              <li>To reply to you and arrange your free call.</li>
              <li>To follow up about the free tools and our services, if you signed in to use them. You can ask us to stop at any time.</li>
              <li>To improve the site and its content.</li>
            </ul>
      </section>
      <section>
<h2>What we do not do</h2>
            <ul>
              <li>We do not sell, rent, or share your data with third parties for marketing purposes.</li>
              <li>We do not run targeted advertising trackers on this site.</li>
              <li>We do not provide trading signals, tips, or recommendations and we do not collect data for that purpose.</li>
            </ul>
      </section>
      <section>
<h2>Data retention</h2>
            <p>Submission records are retained as long as we have an active or potential engagement with you. You may request deletion at any time by emailing <a href="mailto:ceo@yuktrix.org">ceo@yuktrix.org</a>.</p>
      </section>
      <section>
<h2>Subprocessors</h2>
            <p>We use a small number of third-party services to operate this site:</p>
            <ul>
              <li><strong>Netlify</strong>: hosting and serverless functions.</li>
              <li><strong>Google Workspace</strong>: storage of submission records (Google Sheets) and email delivery.</li>
              <li><strong>Resend</strong> (optional): transactional autoresponder email.</li>
              <li><strong>Google Analytics 4</strong> (if enabled): aggregated traffic analytics with IP anonymization.</li>
            </ul>
      </section>
      <section>
<h2>Indian IT Act / DPDP compliance</h2>
            <p>Our processing complies with the relevant provisions of the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023. You have the right to access, correct, and erase your personal data and to withdraw consent at any time.</p>
      </section>
      <section>
<h2>Contact</h2>
            <p>Questions or requests: <a href="mailto:ceo@yuktrix.org">ceo@yuktrix.org</a>.</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { useSeo } from "~/composables/useSeo";

useSeo({
  title: "Privacy Policy | Yuktrix",
  description:
    "How Yuktrix collects, uses, and protects your data. Form submissions, analytics, subprocessors, retention, and your rights under the IT Act and DPDP Act.",
  path: "/privacy",
});

const lastUpdated = "December 11, 2026";
</script>
