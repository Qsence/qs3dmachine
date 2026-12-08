/**
 * Cloudflare Pages Function — /api/chat
 * Mirrors the Vercel api/chat handler for inquiry form submissions.
 */
const ALLOWED = (
  globalThis.CHAT_ALLOWED_ORIGINS ||
  "https://qs3dmachine.com,https://www.qs3dmachine.com,https://qsfoodmach.com,https://www.qsfoodmach.com,http://localhost:4180,http://127.0.0.1:4180"
).split(",").map((s) => s.trim()).filter(Boolean);

function corsHeaders(origin, env) {
  const list = String(env.CHAT_ALLOWED_ORIGINS || ALLOWED.join(","))
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const o =
    list.includes(origin) ||
    (origin && (origin.endsWith(".pages.dev") || origin.endsWith(".vercel.app")))
      ? origin
      : list[0];
  return {
    "Access-Control-Allow-Origin": o,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Content-Type": "application/json; charset=utf-8",
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), { status, headers });
}

async function notifyEmail(env, entry) {
  const to = env.LEAD_NOTIFY_EMAIL || "arwinli@163.com";
  const host = env.SMTP_HOST;
  const user = env.SMTP_USER;
  const pass = env.SMTP_PASS;
  const from = env.SMTP_FROM || user;
  if (!host || !user || !pass || !from) {
    console.log("SMTP not configured; inquiry accepted without email", entry.id);
    return;
  }
  // Prefer Resend if configured (Workers-friendly)
  if (env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `[QS3Dmachine] ${entry.source || "inquiry"} — ${entry.name}`,
        text: Object.entries(entry)
          .map(([k, v]) => `${k}: ${v}`)
          .join("\n"),
      }),
    });
    if (!res.ok) throw new Error("resend " + res.status);
    return;
  }
  console.log("No RESEND_API_KEY; skipping outbound email for", entry.id);
}

export async function onRequest(context) {
  const { request, env } = context;
  const origin = request.headers.get("Origin") || "";
  const headers = corsHeaders(origin, env);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (request.method !== "POST") {
    return json({ ok: false, error: "method not allowed" }, 405, headers);
  }

  try {
    const body = await request.json();
    const name = String(body.name || "").trim().slice(0, 80);
    const email = String(body.email || "").trim().slice(0, 120);
    const phone = String(body.phone || "").trim().slice(0, 32);
    const country = String(body.country || "").trim().slice(0, 80);
    const product = String(body.product || "").trim().slice(0, 200);
    const message = String(body.message || body.contents || "").trim().slice(0, 4000);
    const page = String(body.page || "").trim().slice(0, 500);
    const lang = String(body.lang || "").trim().slice(0, 16);
    const source = String(body.source || "inquiry-form").trim().slice(0, 32);

    if (!name) return json({ ok: false, error: "invalid name" }, 400, headers);
    if (!email) return json({ ok: false, error: "invalid email" }, 400, headers);
    if (!message || message.length < 2) {
      return json({ ok: false, error: "invalid message" }, 400, headers);
    }

    const entry = {
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      country,
      product,
      message,
      page,
      lang,
      source,
      createdAt: new Date().toISOString(),
    };

    if (env.INQUIRIES) {
      await env.INQUIRIES.put(`inquiry:${entry.id}`, JSON.stringify(entry));
    }

    try {
      await notifyEmail(env, entry);
    } catch (mailErr) {
      console.error("mail notify failed", mailErr);
    }

    return json({ ok: true, id: entry.id }, 200, headers);
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: "server error" }, 500, headers);
  }
}
