// Yerel önizleme: statik dosyalar + vercel.json başlıkları (CSP dahil) + cleanUrls + /api/lead işlevi.
// Kullanım:  node tools/dev-server.mjs [port]
// --yerel-eva: EVA'nın gerçek site talep modülünü (eva/server/tests/site_lead_devserver.py) rastgele bir deneme
// sırrıyla başlatır ve /api/lead'i ona yönlendirir; bildirim bu terminale yazılır, gerçek EVA'ya hiçbir şey gitmez.
import http from "node:http";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const leadHandler = require(path.join(root, "api", "lead.js"));
const statusHandler = require(path.join(root, "api", "durum.js"));
const vercel = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
const args = process.argv.slice(2);
const port = Number(args.find((a) => /^\d+$/.test(a)) || process.env.PORT || 5173);

if (args.includes("--yerel-eva")) {
  const secret = crypto.randomBytes(32).toString("hex");
  process.env.SITE_LEAD_SECRET = secret;
  process.env.EVA_LEAD_URL = "http://127.0.0.1:8767/hook/site-lead";
  const evaServer = path.resolve(root, "..", "eva", "server");
  const child = spawn("python", ["tests/site_lead_devserver.py"], {
    cwd: evaServer,
    env: { ...process.env, SITE_LEAD_SECRET: secret, PYTHONIOENCODING: "utf-8", PYTHONUNBUFFERED: "1" },
    stdio: "inherit",
  });
  process.on("exit", () => child.kill());
}

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8",
};

function headersFor(urlPath) {
  const out = {};
  for (const rule of vercel.headers || []) {
    const re = new RegExp("^" + rule.source.replace(/\(\.\*\)/g, ".*") + "$");
    if (re.test(urlPath)) for (const h of rule.headers) out[h.key] = h.value;
  }
  return out;
}

function resolveFile(urlPath) {
  const clean = path.normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, "");
  const candidates = urlPath === "/" ? ["index.html"] : [clean, clean + ".html"];
  for (const c of candidates) {
    const full = path.join(root, c);
    if (!full.startsWith(root + path.sep)) return null;
    if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  }
  return null;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  for (const [k, v] of Object.entries(headersFor(url.pathname))) res.setHeader(k, v);
  if (url.pathname === "/api/lead") {
    try {
      await leadHandler(req, res);
    } catch (e) {
      console.error(e);
      res.statusCode = 500;
      res.end("{}");
    }
    console.log("POST /api/lead →", res.statusCode);
    return;
  }
  if (url.pathname === "/api/durum") {
    try {
      await statusHandler(req, res);
    } catch (e) {
      console.error(e);
      res.statusCode = 500;
      res.end("{}");
    }
    return;
  }
  const file = resolveFile(url.pathname);
  if (!file || /[\\/](api|tools|\.git)[\\/]/.test(file)) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return fs.createReadStream(path.join(root, "404.html")).pipe(res);
  }
  res.setHeader("Content-Type", TYPES[path.extname(file)] || "application/octet-stream");
  fs.createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`AyveX önizleme: http://127.0.0.1:${port}`));
