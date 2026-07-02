const { appendInquiry } = require("./lib/inquiries-store");
const { notifyLeadByEmail } = require("./lib/mail-notify");

function corsHeaders(origin) {
  const list = (process.env.CHAT_ALLOWED_ORIGINS ||
    "https://qsfoodmach.com,https://www.qsfoodmach.com,http://localhost:4180,http://127.0.0.1:4180")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const o =
    list.includes(origin) || (origin && origin.endsWith(".vercel.app"))
      ? origin
      : list[0];
  return {
    "Access-Control-Allow-Origin": o,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
}

function json(res, status, body, extraHeaders) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  for (const [k, v] of Object.entries(extraHeaders || {})) {
    res.setHeader(k, v);
  }
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (c) => {
      raw += c;
      if (raw.length > 32_000) reject(new Error("payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("invalid json"));
      }
    });
    req.on("error", reject);
  });
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || "";
  const headers = corsHeaders(origin);

  if (req.method === "OPTIONS") {
    res.writeHead(204, headers);
    res.end();
    return;
  }

  if (req.method !== "POST") {
    json(res, 405, { ok: false, error: "method not allowed" }, headers);
    return;
  }

  try {
    const body = await readBody(req);
    const name = String(body.name || "").trim().slice(0, 80);
    const email = String(body.email || "").trim().slice(0, 120);
    const phone = String(body.phone || "").trim().slice(0, 32);
    const country = String(body.country || "").trim().slice(0, 80);
    const product = String(body.product || "").trim().slice(0, 200);
    const message = String(body.message || body.contents || "").trim().slice(0, 4000);
    const page = String(body.page || "").trim().slice(0, 500);
    const lang = String(body.lang || "").trim().slice(0, 16);
    const source = String(body.source || "inquiry-form").trim().slice(0, 32);

    if (!name || name.length < 1) {
      json(res, 400, { ok: false, error: "invalid name" }, headers);
      return;
    }
    if (!email) {
      json(res, 400, { ok: false, error: "invalid email" }, headers);
      return;
    }
    if (!message || message.length < 2) {
      json(res, 400, { ok: false, error: "invalid message" }, headers);
      return;
    }

    const entry = await appendInquiry({
      name,
      email,
      phone,
      country,
      product,
      message,
      page,
      lang,
      source,
      contact: phone || email,
    });

    await notifyLeadByEmail(entry);

    json(res, 200, { ok: true, id: entry.id }, headers);
  } catch (err) {
    console.error(err);
    json(res, 500, { ok: false, error: "server error" }, headers);
  }
};
