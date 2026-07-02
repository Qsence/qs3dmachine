const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");

const MAX_ITEMS = 500;

function useUpstash() {
  return !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

function filePath() {
  if (process.env.INQUIRIES_FILE) return process.env.INQUIRIES_FILE;
  return path.join(process.cwd(), "data", "inquiries.json");
}

async function upstash(commands) {
  const url = process.env.UPSTASH_REDIS_REST_URL.replace(/\/$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error("upstash " + res.status);
  return res.json();
}

async function loadFromFile() {
  const fp = filePath();
  try {
    const raw = await fs.readFile(fp, "utf8");
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (e) {
    if (e.code === "ENOENT") return [];
    throw e;
  }
}

async function saveToFile(items) {
  const fp = filePath();
  await fs.mkdir(path.dirname(fp), { recursive: true });
  await fs.writeFile(fp, JSON.stringify(items.slice(0, MAX_ITEMS), null, 2), "utf8");
}

async function loadFromUpstash() {
  const key = process.env.INQUIRIES_REDIS_KEY || "qsfoodmach:inquiries";
  const data = await upstash(["LRANGE", key, "0", String(MAX_ITEMS - 1)]);
  const list = (data && data.result) || [];
  return list
    .map((s) => {
      try {
        return JSON.parse(s);
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .reverse();
}

async function appendToUpstash(entry) {
  const key = process.env.INQUIRIES_REDIS_KEY || "qsfoodmach:inquiries";
  await upstash(["LPUSH", key, JSON.stringify(entry)]);
  await upstash(["LTRIM", key, "0", String(MAX_ITEMS - 1)]);
}

async function appendInquiry(fields) {
  const entry = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    company: fields.company || "",
    name: fields.name || "",
    title: fields.title || "",
    phone: fields.phone || "",
    email: fields.email || "",
    contact: fields.contact || fields.phone || fields.email || "",
    country: fields.country || "",
    product: fields.product || "",
    message: fields.message || fields.requirements || "",
    page: fields.page || "",
    lang: fields.lang || "en",
    source: fields.source || "website",
    read: false,
  };

  if (useUpstash()) {
    await appendToUpstash(entry);
    return entry;
  }

  const items = await loadFromFile();
  items.unshift(entry);
  await saveToFile(items);
  return entry;
}

module.exports = { appendInquiry, filePath };
