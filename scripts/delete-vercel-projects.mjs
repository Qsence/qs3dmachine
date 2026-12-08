#!/usr/bin/env node
/**
 * Delete Vercel projects for qs3dmachine.com (qsfoodmach) and kaisuo-mold.com (kaisuo).
 * Uses CLI auth.json token and routes api.vercel.com via vercel.com edge IPs
 * (api.vercel.com direct IP is often unreachable in this network).
 */
import fs from "node:fs";
import https from "node:https";

const AUTH = "C:/Users/Administrator/AppData/Roaming/com.vercel.cli/Data/auth.json";
const TEAM = "team_8risJiGmwvuY2tb9F1v5PX1z";
const IPS = ["64.239.109.65", "64.239.123.129"];
const TARGETS = new Set(["qsfoodmach", "kaisuo", "qs3dmachine", "kaisuo-mold"]);
const KNOWN = [
  { name: "qsfoodmach", id: "prj_ieyJsEkhrF06arH7omBX8yc10N76" },
  { name: "kaisuo", id: "prj_nqgkjvB1wyapmQxoRPrBfySY1WAq" },
];

function loadToken() {
  const auth = JSON.parse(fs.readFileSync(AUTH, "utf8"));
  if (!auth.token) throw new Error("No Vercel token in auth.json — run: npx vercel login");
  return auth.token;
}

function req(ip, method, path, token) {
  return new Promise((resolve, reject) => {
    const r = https.request(
      {
        host: ip,
        servername: "api.vercel.com",
        path,
        method,
        headers: {
          Host: "api.vercel.com",
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        timeout: 60000,
      },
      (res) => {
        let b = "";
        res.on("data", (d) => (b += d));
        res.on("end", () => resolve({ status: res.statusCode, body: b }));
      }
    );
    r.on("error", reject);
    r.on("timeout", () => {
      r.destroy();
      reject(new Error(`timeout ${ip}`));
    });
    r.end();
  });
}

async function withIp(token, method, path) {
  let last;
  for (const ip of IPS) {
    try {
      const r = await req(ip, method, path, token);
      if (r.status !== 502 && r.status !== 504) return { ...r, ip };
      last = r;
    } catch (e) {
      last = { status: 0, body: String(e.message || e), ip };
    }
  }
  return last;
}

async function main() {
  const token = loadToken();
  const list = await withIp(token, "GET", `/v9/projects?teamId=${TEAM}&limit=100`);
  console.log("list", list.status, "via", list.ip);
  if (list.status === 403 && /invalidToken/i.test(list.body)) {
    throw new Error("Vercel token expired/invalid. Log in again (npx vercel login), then re-run.");
  }
  if (list.status >= 400) throw new Error(`list failed ${list.status}: ${list.body.slice(0, 300)}`);

  const projects = JSON.parse(list.body).projects || [];
  console.log(
    "all projects:",
    projects.map((p) => p.name).join(", ") || "(none)"
  );

  const map = new Map();
  for (const p of projects) {
    if (TARGETS.has(p.name) || /kaisuo|qsfood|qs3d/i.test(p.name)) map.set(p.id, p);
  }
  for (const k of KNOWN) map.set(k.id, { ...k, ...(map.get(k.id) || {}) });

  if (!map.size) {
    console.log("Nothing to delete (targets already gone).");
    return;
  }

  for (const p of map.values()) {
    const del = await withIp(token, "DELETE", `/v9/projects/${p.id}?teamId=${TEAM}`);
    console.log(`DELETE ${p.name || p.id} → ${del.status}`, del.body.slice(0, 160));
  }

  const list2 = await withIp(token, "GET", `/v9/projects?teamId=${TEAM}&limit=100`);
  const left = (JSON.parse(list2.body).projects || []).map((p) => p.name);
  console.log("remaining projects:", left.join(", ") || "(none)");
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
