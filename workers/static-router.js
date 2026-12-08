/**
 * Cloudflare Worker: serve static assets + /api/chat inquiry handler.
 */
const ALLOWED_DEFAULT =
  "https://qs3dmachine.com,https://www.qs3dmachine.com,https://qsfoodmach.com,https://www.qsfoodmach.com,http://localhost:4180,http://127.0.0.1:4180";

function corsHeaders(origin, env) {
  const list = String(env.CHAT_ALLOWED_ORIGINS || ALLOWED_DEFAULT)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const o =
    list.includes(origin) ||
    (origin && (origin.endsWith(".workers.dev") || origin.endsWith(".pages.dev")))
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

async function handleChat(request, env) {
  const origin = request.headers.get("Origin") || "";
  const headers = corsHeaders(origin, env);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") {
    return Response.json({ ok: false, error: "method not allowed" }, { status: 405, headers });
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
    if (!name) return Response.json({ ok: false, error: "invalid name" }, { status: 400, headers });
    if (!email) return Response.json({ ok: false, error: "invalid email" }, { status: 400, headers });
    if (!message || message.length < 2) {
      return Response.json({ ok: false, error: "invalid message" }, { status: 400, headers });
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
    if (env.RESEND_API_KEY) {
      const to = env.LEAD_NOTIFY_EMAIL || "arwinli@163.com";
      const from = env.SMTP_FROM || "onboarding@resend.dev";
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject: `[QS3Dmachine] ${source} — ${name}`,
          text: Object.entries(entry)
            .map(([k, v]) => `${k}: ${v}`)
            .join("\n"),
        }),
      });
    }
    return Response.json({ ok: true, id: entry.id }, { status: 200, headers });
  } catch (err) {
    console.error(err);
    return Response.json({ ok: false, error: "server error" }, { status: 500, headers });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/chat" || url.pathname === "/api/chat/") {
      return handleChat(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
