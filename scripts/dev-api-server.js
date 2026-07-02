#!/usr/bin/env node
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const PORT = Number(process.env.PORT || 4180);

function loadEnvFile(filePath) {
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    raw.split(/\r?\n/).forEach(function (line) {
      const t = line.trim();
      if (!t || t.startsWith("#")) return;
      const eq = t.indexOf("=");
      if (eq === -1) return;
      const key = t.slice(0, eq).trim();
      const val = t.slice(eq + 1).trim();
      if (key && process.env[key] === undefined) process.env[key] = val;
    });
  } catch {
    /* optional */
  }
}

loadEnvFile(path.join(ROOT, "config", "chat.env"));
loadEnvFile(path.join(ROOT, ".env"));

delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;
delete process.env.KV_REST_API_URL;
delete process.env.KV_REST_API_TOKEN;

process.env.LEAD_NOTIFY_EMAIL = process.env.LEAD_NOTIFY_EMAIL || "arwinli@163.com";
process.env.INQUIRIES_FILE =
  process.env.INQUIRIES_FILE || path.join(ROOT, "data", "inquiries.json");
process.env.CHAT_ALLOWED_ORIGINS =
  process.env.CHAT_ALLOWED_ORIGINS ||
  "http://localhost:4180,http://127.0.0.1:4180,https://qsfoodmach.com,https://www.qsfoodmach.com";

const chat = require("../api/chat");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
};

function mockReq(method, urlPath, headers, body) {
  return {
    method,
    url: urlPath,
    headers: headers || {},
    on(ev, fn) {
      if (ev === "data" && body) fn(Buffer.from(body));
      if (ev === "end") fn();
    },
  };
}

function mockRes() {
  const res = {
    statusCode: 200,
    _headers: {},
    setHeader(k, v) {
      this._headers[k] = v;
    },
    writeHead(code, hdrs) {
      this.statusCode = code;
      if (hdrs) Object.assign(this._headers, hdrs);
    },
    end(body) {
      this.body = body;
      this.done = true;
    },
  };
  return res;
}

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const rel = decoded.replace(/^\/+/, "") || "index.html";
  const abs = path.normalize(path.join(ROOT, rel));
  if (!abs.startsWith(ROOT)) return null;
  return abs;
}

function resolveStatic(urlPath) {
  let abs = safePath(urlPath);
  if (!abs) return null;

  try {
    const stat = fs.statSync(abs);
    if (stat.isDirectory()) {
      abs = path.join(abs, "index.html");
      if (!fs.existsSync(abs)) return null;
    }
    return abs;
  } catch {
    if (!path.extname(abs)) {
      const withHtml = abs + ".html";
      if (fs.existsSync(withHtml)) return withHtml;
    }
    return null;
  }
}

function sendStatic(res, urlPath) {
  const file = resolveStatic(urlPath);
  if (!file) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  const ext = path.extname(file).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  res.writeHead(200, { "Content-Type": type });
  fs.createReadStream(file).pipe(res);
}

async function handleApi(req, res, urlPath, body) {
  const out = mockRes();
  try {
    if (urlPath === "/api/chat") {
      await chat(mockReq(req.method, urlPath, req.headers, body), out);
    } else {
      out.statusCode = 404;
      out.end(JSON.stringify({ ok: false, error: "not found" }));
    }
  } catch (e) {
    console.error(e);
    out.statusCode = 500;
    out.end(JSON.stringify({ ok: false, error: "server error" }));
  }
  res.writeHead(out.statusCode, out._headers);
  res.end(out.body || "");
}

const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://127.0.0.1");
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", async () => {
    if (u.pathname.startsWith("/api/")) {
      await handleApi(req, res, u.pathname, body);
      return;
    }
    sendStatic(res, u.pathname === "/" ? "/index.html" : u.pathname);
  });
});

server.listen(PORT, () => {
  console.log("QSfoodmach dev server http://127.0.0.1:" + PORT);
  console.log("  Lead email:", process.env.LEAD_NOTIFY_EMAIL);
  console.log("  Configure SMTP in config/chat.env for automatic email delivery.");
});
