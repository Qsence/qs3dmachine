const LEAD_NOTIFY_EMAIL = process.env.LEAD_NOTIFY_EMAIL || "arwinli@163.com";

function sourceLabel(entry) {
  const s = entry.source || "website";
  if (s === "inquiry-form") return "在线留言";
  if (s === "product-inquiry") return "产品页留言";
  return "官网留资";
}

function buildHtml(entry) {
  const rows = [
    ["姓名", entry.name],
    ["邮箱", entry.email],
    ["电话", entry.phone],
    ["国家", entry.country],
    ["产品", entry.product],
    ["留言", entry.message],
    ["来源页面", entry.page],
    ["语言", entry.lang],
    ["提交时间", entry.createdAt],
    ["来源", entry.source || "website"],
  ];
  const tr = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px;border:1px solid #ddd;background:#f8fafc;font-weight:600">${k}</td>` +
        `<td style="padding:8px;border:1px solid #ddd">${String(v).replace(/</g, "&lt;")}</td></tr>`
    )
    .join("");
  return `<!doctype html><html><body style="font-family:sans-serif;color:#1e293b">
<h2>QSfoodmach 官网 — 新留言</h2>
<table style="border-collapse:collapse;max-width:640px">${tr}</table>
<p style="color:#64748b;font-size:13px">此邮件由 QSfoodmach 官网留言表单自动发送。</p>
</body></html>`;
}

function buildText(entry) {
  return [
    "【QSfoodmach 官网】新留言",
    "姓名：" + (entry.name || "—"),
    "邮箱：" + (entry.email || "—"),
    "电话：" + (entry.phone || "—"),
    "国家：" + (entry.country || "—"),
    "产品：" + (entry.product || "—"),
    "",
    "留言内容：",
    entry.message || "—",
    "",
    "来源页面：" + (entry.page || "—"),
    "语言：" + (entry.lang || "—"),
    "来源：" + (entry.source || "website"),
    "时间：" + (entry.createdAt || new Date().toISOString()),
  ].join("\n");
}

async function sendViaResend(entry) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const from = process.env.RESEND_FROM || "QSfoodmach Website <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [LEAD_NOTIFY_EMAIL],
      subject: "【QSfoodmach】" + sourceLabel(entry) + "：" + (entry.name || "访客"),
      html: buildHtml(entry),
      text: buildText(entry),
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error("Resend " + res.status + " " + err);
  }
  return true;
}

async function sendViaSmtp(entry) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return false;

  const subject = "【QSfoodmach】" + sourceLabel(entry) + "：" + (entry.name || "访客");
  const text = buildText(entry);
  const html = buildHtml(entry);
  const from = process.env.SMTP_FROM || user;

  try {
    const nodemailer = require("nodemailer");
    const port = Number(process.env.SMTP_PORT || 465);
    const secure = process.env.SMTP_SECURE !== "false";
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from,
      to: LEAD_NOTIFY_EMAIL,
      subject,
      text,
      html,
    });
    return true;
  } catch (e) {
    if (e.code !== "MODULE_NOT_FOUND") throw e;
  }

  const { sendMail } = require("./smtp-send");
  await sendMail({
    host,
    port: Number(process.env.SMTP_PORT || 465),
    user,
    pass,
    from,
    to: LEAD_NOTIFY_EMAIL,
    subject,
    text,
    html,
  });
  return true;
}

async function notifyLeadByEmail(entry) {
  if (process.env.LEAD_NOTIFY_EMAIL === "off") return { sent: false, reason: "disabled" };

  try {
    if (await sendViaResend(entry)) return { sent: true, via: "resend" };
    if (await sendViaSmtp(entry)) return { sent: true, via: "smtp" };
    console.warn(
      "[mail-notify] Email not sent — configure SMTP_* or RESEND_API_KEY. Lead saved to inquiries."
    );
    return { sent: false, reason: "not_configured" };
  } catch (err) {
    console.error("[mail-notify]", err);
    return { sent: false, reason: err.message };
  }
}

module.exports = { notifyLeadByEmail, buildText, buildHtml, LEAD_NOTIFY_EMAIL };
