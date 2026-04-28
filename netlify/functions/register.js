const GAS_URL =
  "https://script.google.com/macros/s/AKfycbx974zdf1RAyxgTIlMtkR0bQuk3LReIfAW3cQ4XZPB-KcF13i6qilJvACz51I12eANC/exec";

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "YuktriX <hello@yuktrix.in>";
const REPLY_TO = process.env.RESEND_REPLY_TO || "ceo@yuktrix.org";
const SITE_URL = process.env.SITE_URL || "https://yuktrix.in";

const parseFormBody = (body) => {
  const params = new URLSearchParams(body || "");
  const out = {};
  for (const [k, v] of params.entries()) out[k] = v;
  return out;
};

const escapeHtml = (s) =>
  String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const buildEmail = (data) => {
  const name = (data.name || "there").trim().split(/\s+/)[0];
  const text = `Hi ${name},

Thanks for reaching out to YuktriX. We've received your strategy assessment request and will review your setup within 24 hours.

Here's what happens next:
1. We review your background and current trading setup
2. We email you 2–3 time slots for a 30–45 min call
3. On the call, we recommend the right starting engagement (no pitch, just a clear path)

While you wait, a few things you might find useful:
- Our research blog: ${SITE_URL}/blog
- Engagements & pricing: ${SITE_URL}/services
- FAQ: ${SITE_URL}/faq

If anything is urgent, reply directly to this email or message us on WhatsApp.

— The YuktriX team
${SITE_URL}`;

  const html = `<!doctype html>
<html><body style="margin:0;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:#fafafa;color:#090a0a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;padding:32px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;border:1px solid #e7e7e7;overflow:hidden;">
        <tr><td style="background:#090a0a;padding:24px 32px;">
          <div style="font-family:'Space Grotesk',sans-serif;font-weight:700;letter-spacing:0.25em;font-size:22px;color:#ffffff;">YUKTRIX</div>
          <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#db961f;margin-top:4px;">Strategy Assessment</div>
        </td></tr>
        <tr><td style="padding:32px;">
          <p style="margin:0 0 12px;font-size:18px;font-weight:600;">Hi ${escapeHtml(name)},</p>
          <p style="margin:0 0 16px;line-height:1.6;color:#444;">Thanks for reaching out. We&rsquo;ve received your strategy assessment request and will review your setup within <strong>24 hours</strong>.</p>
          <p style="margin:0 0 8px;font-weight:600;">What happens next:</p>
          <ol style="margin:0 0 20px 18px;padding:0;color:#444;line-height:1.7;">
            <li>We review your background and current trading setup</li>
            <li>We email you 2&ndash;3 time slots for a 30&ndash;45 min call</li>
            <li>On the call, we recommend the right starting engagement &mdash; no pitch, just a clear path</li>
          </ol>
          <p style="margin:0 0 8px;font-weight:600;">While you wait:</p>
          <ul style="margin:0 0 24px 18px;padding:0;color:#444;line-height:1.7;">
            <li><a href="${SITE_URL}/blog" style="color:#db961f;text-decoration:none;">Research blog</a> &mdash; systemized trading & quant research</li>
            <li><a href="${SITE_URL}/services" style="color:#db961f;text-decoration:none;">Engagements & pricing</a></li>
            <li><a href="${SITE_URL}/faq" style="color:#db961f;text-decoration:none;">FAQ</a> &mdash; straight answers</li>
          </ul>
          <p style="margin:0;color:#666;font-size:13px;">If anything is urgent, just reply to this email.</p>
        </td></tr>
        <tr><td style="background:#fafafa;padding:18px 32px;border-top:1px solid #eee;color:#888;font-size:11px;">
          &mdash; The YuktriX team &middot; <a href="${SITE_URL}" style="color:#888;">yuktrix.in</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  return { text, html };
};

const sendAutoresponder = async (data) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !data.email || data.represent === "Newsletter") return null;

  try {
    const { text, html } = buildEmail(data);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [data.email],
        reply_to: REPLY_TO,
        subject: "We received your YuktriX strategy assessment request",
        text,
        html,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      console.warn("Resend non-OK:", res.status, body);
    }
    return res.ok;
  } catch (err) {
    console.warn("Resend failed:", err);
    return false;
  }
};

export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const data = parseFormBody(event.body);

  let gasResponseText = "";
  try {
    const response = await fetch(GAS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: event.body,
      redirect: "follow",
    });
    gasResponseText = await response.text();
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ ok: false, error: String(err) }),
    };
  }

  // Fire-and-forget autoresponder so submission UX is never blocked by email failure.
  sendAutoresponder(data).catch((e) => console.warn("autoresponder error", e));

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: gasResponseText,
  };
}
