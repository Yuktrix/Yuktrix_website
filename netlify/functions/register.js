// Receives every form on the site, saves it to the Google Sheet, alerts Yuktrix by email
// and sends the visitor a reply.
const SHEET_URL =
  process.env.GAS_URL ||
  "https://script.google.com/macros/s/AKfycbx974zdf1RAyxgTIlMtkR0bQuk3LReIfAW3cQ4XZPB-KcF13i6qilJvACz51I12eANC/exec";
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "Yuktrix <hello@yuktrix.in>";
const REPLY_TO = process.env.RESEND_REPLY_TO; // set in Netlify
// Who hears about new leads (several addresses: separate with commas). Set in Netlify.
const ALERT_TO = () => (process.env.LEAD_ALERT_EMAIL || process.env.RESEND_REPLY_TO || "").split(",").map((s) => s.trim()).filter(Boolean);
const SITE_URL = process.env.SITE_URL || "https://yuktrix.in";
const MAX_BODY = 20_000;

const answer = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body),
});

const escapeHtml = (s) =>
  String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Apps Script answers 200 even when it fails, so the text has to be checked too. */
export const sheetSaved = (ok, text) => {
  if (!ok) return false;
  const body = String(text || "").trim();
  try {
    const json = JSON.parse(body);
    if (json && typeof json === "object") {
      if (json.error || json.ok === false || json.success === false) return false;
      return !/^(error|fail)/i.test(String(json.result ?? json.status ?? ""));
    }
  } catch {
    // Not JSON. An HTML error page still counts as a failure.
  }
  return !(/<html/i.test(body) && /(error|exception|authorization|not found|unable to open)/i.test(body));
};

const isSignIn = (data) => /^Free (tools|strategies) sign-in/.test(data.build || "");

const replyEmail = (data) => {
  const known = data.name && data.name !== "Not given";
  const first = known ? data.name.trim().split(/\s+/)[0] : "there";
  if (isSignIn(data)) {
    const link = `${SITE_URL}/tools`;
    return {
      text: `Hi ${first},\n\nYou're signed in to Yuktrix's free trading tools and strategy lessons.\n\nTools: ${link}\nStrategies: ${SITE_URL}/strategies\n\nA good place to start is the trading coach. Log your last ten trades and it'll show you which habit is costing you most.\n\nQuestions? Just reply to this email.\n\nYuktrix`,
      html: `<!doctype html><html><body style="margin:0;padding:32px 16px;background:#e8edfb;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#12163f"><div style="max-width:496px;margin:0 auto;padding:32px;background:#fff;border-radius:14px;font-size:16px;line-height:1.6"><p style="margin:0 0 20px;font-size:20px;font-weight:700">Yuktrix</p><p>Hi ${escapeHtml(first)},</p><p>You&rsquo;re signed in to our free trading tools and <a href="${SITE_URL}/strategies" style="color:#3a48c8">strategy lessons</a>.</p><p>A good place to start is the trading coach. Log your last ten trades and it&rsquo;ll show you which habit is costing you most.</p><p style="margin:24px 0"><a href="${link}" style="display:inline-block;padding:13px 22px;border-radius:10px;background:#c2185b;color:#fff;font-weight:700;text-decoration:none">Open the tools</a></p><p>Questions? Just reply to this email.</p></div></body></html>`,
    };
  }
  const text = `Hi ${first},

Thanks for writing to Yuktrix. We've got your message and will reply within 24 hours with a time for your free 15-minute call.

You don't need to prepare anything. If you'd like to add something, just reply to this email.

Yuktrix
${SITE_URL}`;
  const html = `<!doctype html><html><body style="margin:0;background:#f2f4f7;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#14212b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px"><tr><td style="padding:32px;font-size:16px;line-height:1.6">
<p style="margin:0 0 24px;font-size:20px;font-weight:700">Yuktrix</p>
<p>Hi ${escapeHtml(first)},</p>
<p>Thanks for writing to Yuktrix. We&rsquo;ve got your message and will reply within <strong>24 hours</strong> with a time for your free 15-minute call.</p>
<p>You don&rsquo;t need to prepare anything. If you&rsquo;d like to add something, just reply to this email.</p>
<p style="margin:24px 0 0"><a href="${SITE_URL}/projects" style="font-weight:700;color:#14212b">See what we build</a></p>
</td></tr></table></td></tr></table></body></html>`;
  return { text, html };
};

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || "");

const sendEmail = async (message) => {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM_EMAIL, ...message }),
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) throw new Error(`Resend answered ${res.status}`);
};

const sendReply = async (data) => {
  if (!process.env.RESEND_API_KEY || !isEmail(data.email)) return;
  // Extra details are a second message from the same person. One reply is enough.
  if (/more details$/.test(data.build || "")) return;
  const message = { to: [data.email], subject: isSignIn(data) ? "Your free trading tools and lessons" : "We got your message", ...replyEmail(data) };
  if (REPLY_TO) message.reply_to = REPLY_TO;
  await sendEmail(message);
};

/** The email Yuktrix gets for each lead: everything they typed, with call and WhatsApp buttons. */
export const alertEmail = (data, saved) => {
  const given = (v) => (v && !/^not (given|provided)$/i.test(v) ? v.trim() : "");
  const name = given(data.name), phone = given(data.phone), need = given(data.lookingFor);
  const more = /more details$/.test(data.build || "");
  const rows = [
    ["Name", name || "Not given"], ["Phone", phone], ["Needs", need], ["Who", given(data.represent)],
    ["Stage", given(data.approach)], ["Message", given(data.objective)], ["Email", given(data.email)],
    ["Came from", given(data.build)], ["Page", given(data.pageUrl)],
    ["Time", new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })],
  ].filter(([, v]) => v);
  const warning = saved ? "" : "This lead was NOT saved to the Google Sheet. Please note it down from here.";
  const digits = phone.replace(/\D/g, "");
  const button = (href, label, color) => `<a href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:13px 22px;border-radius:10px;background:${color};color:#fff;font-weight:700;text-decoration:none">${label}</a>`;
  const hello = encodeURIComponent(`Hi${name ? ` ${name.split(/\s+/)[0]}` : ""}, this is Yuktrix. ${isSignIn(data) ? "You signed in to our free trading tools and lessons. How are you finding them?" : "Thanks for writing to us. When is a good time for a 15-minute call?"}`);
  const html = `<!doctype html><html><body style="margin:0;background:#e8edfb;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#12163f">
<div style="max-width:560px;margin:0 auto;padding:24px 16px"><div style="background:#fff;border-radius:14px;padding:24px;font-size:16px;line-height:1.5">
<p style="margin:0 0 16px;font-size:20px;font-weight:700">${more ? "More details from" : isSignIn(data) ? "New sign-in:" : "New lead:"} ${escapeHtml(name || phone || data.email)}</p>
${warning ? `<p style="margin:0 0 16px;padding:12px;border-radius:8px;background:#fff1e8;font-weight:700">${warning}</p>` : ""}
${digits ? `<p style="margin:0 0 12px">${button(`tel:+${digits}`, "Call", "#c2185b")}${button(`https://wa.me/${digits}?text=${hello}`, "WhatsApp", "#1c2260")}</p>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;color:#555b86;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:8px 0;font-weight:600">${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>
</div></div></body></html>`;
  const text = [warning, ...rows.map(([k, v]) => `${k}: ${v}`)].filter(Boolean).join("\n");
  const subject = `${more ? "More details" : isSignIn(data) ? "New sign-in" : "New lead"}: ${[name || phone || data.email, need].filter(Boolean).join(", ")}`.replace(/\s+/g, " ").slice(0, 150);
  return { subject, html, text };
};

/** True only when the alert really went out. */
const sendAlert = async (data, saved) => {
  const to = ALERT_TO();
  if (!process.env.RESEND_API_KEY || !to.length) {
    console.warn("No lead alert: set RESEND_API_KEY and LEAD_ALERT_EMAIL in Netlify.");
    return false;
  }
  const message = { to, ...alertEmail(data, saved) };
  if (isEmail(data.email)) message.reply_to = data.email;
  await sendEmail(message);
  return true;
};

const saveToSheet = async (raw) => {
  try {
    const res = await fetch(SHEET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: raw,
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
    });
    if (sheetSaved(res.ok, await res.text())) return true;
    console.error("Lead not saved to the sheet:", res.status);
  } catch (error) {
    console.error("Lead not saved to the sheet:", String(error));
  }
  return false;
};

export async function handler(event) {
  if (event.httpMethod !== "POST") return answer(405, { ok: false, error: "Method not allowed" });

  const raw = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString("utf8") : event.body || "";
  if (raw.length > MAX_BODY) return answer(413, { ok: false, error: "Message too long" });
  const data = Object.fromEntries(new URLSearchParams(raw));

  // People never see this field; bots fill it in.
  if (data.website) return answer(200, { ok: true });
  if (!data.phone && !data.email) return answer(400, { ok: false, error: "No way to reply" });

  // For trying the site out without writing to the real sheet.
  if (process.env.LEADS_DRY_RUN) return answer(200, { ok: true, dryRun: true });

  const saved = await saveToSheet(raw);
  const [alerted] = await Promise.all([
    sendAlert(data, saved).catch((error) => { console.error("Lead alert failed:", String(error)); return false; }),
    sendReply(data).catch((error) => console.warn("Reply email failed:", String(error))),
  ]);

  // The lead is safe if it reached the sheet or the inbox. Otherwise the visitor is asked to try again.
  return saved || alerted ? answer(200, { ok: true }) : answer(502, { ok: false, error: "Not saved" });
}
