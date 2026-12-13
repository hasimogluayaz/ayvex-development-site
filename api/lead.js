// İletişim formu → EVA (Ayaz'ın asistanı). Alanları doğrular, gövdeyi ortak sırla (HMAC-SHA256) imzalar ve
// EVA'nın tek giriş kapısına iletir. EVA'ya ulaşılamazsa 502 döner; sayfa ziyaretçiye e-posta seçeneği sunar.
// Ortam değişkenleri (Vercel): SITE_LEAD_SECRET (zorunlu), EVA_LEAD_URL (isteğe bağlı).
const crypto = require("node:crypto");

const DEFAULT_EVA_LEAD_URL = "https://k7m2q.ayvexdevelopment.com/hook/site-lead";
const EMAIL_RE = /^[^@\s<>"']{1,64}@[^@\s<>"']{1,190}\.[A-Za-z]{2,24}$/;
const PROJECT = new Set(["website", "saas", "mobile", "web-mobile", "other"]);
const BUDGET = new Set(["", "under-50k", "50-150k", "150-300k", "300k-plus"]);
const TIMELINE = new Set(["", "asap", "2-4-weeks", "1-2-months", "planning"]);
// Origin bir güvenlik sınırı değildir (başlıksız istek geçer); sadece başka sitelerin tarayıcıdan göndermesini zorlaştırır.
const ALLOWED_HOSTS = /^(ayvexdevelopment\.com|www\.ayvexdevelopment\.com|ayve-x-development(-[a-z0-9-]+)?\.vercel\.app|localhost(:\d+)?|127\.0\.0\.1(:\d+)?)$/;

// Tek başına vekil karakter (\ud800) EVA'da kayıt hatası yapar: toWellFormed ile düzelt.
const wf = (v) => { const s = String(v ?? ""); return typeof s.toWellFormed === "function" ? s.toWellFormed() : s; };
const line = (v, n) => wf(v).replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);
const text = (v, n) => wf(v).replace(/\r\n/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, n);

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body);
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 20000) throw new Error("too_large");
    chunks.push(c);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { ok: false });
  }
  const origin = req.headers.origin || "";
  let originHost = "";
  try { originHost = origin ? new URL(origin).host : ""; } catch { originHost = "invalid"; }
  if (originHost && !ALLOWED_HOSTS.test(originHost)) return send(res, 403, { ok: false });

  let data;
  try {
    data = await readJson(req);
  } catch {
    return send(res, 400, { ok: false, error: "json" });
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return send(res, 400, { ok: false, error: "json" });

  // Bot tuzakları: gizli alan dolu ya da form 2.5 sn'den kısa sürede gönderildiyse sessizce "tamam" de.
  const elapsed = Number(data.elapsed);
  if (line(data.website, 200) || !Number.isFinite(elapsed) || elapsed < 2500) {
    return send(res, 200, { ok: true, ref: "AYX-" + crypto.randomBytes(3).toString("hex").toUpperCase() });
  }

  const lead = {
    name: line(data.name, 100),
    email: line(data.email, 200),
    company: line(data.company, 120),
    projectType: line(data.projectType, 20),
    budget: line(data.budget, 20),
    timeline: line(data.timeline, 20),
    message: text(data.message, 4000),
    lang: data.lang === "en" ? "en" : "tr",
    source: line(data.source, 200),
    // Ziyaretçi takma kimliği (IP + sırdan türetilir, IP'nin kendisi EVA'ya gitmez): EVA aynı kişiden gelen seli susturur.
    client: "",
  };
  if (!lead.name || !EMAIL_RE.test(lead.email) || !lead.message || !PROJECT.has(lead.projectType)
      || !BUDGET.has(lead.budget) || !TIMELINE.has(lead.timeline)) {
    return send(res, 400, { ok: false, error: "fields" });
  }

  const secret = process.env.SITE_LEAD_SECRET || "";
  if (secret.length < 32) {
    console.error("SITE_LEAD_SECRET tanımlı değil");
    return send(res, 502, { ok: false, error: "unavailable" });
  }
  const ip = String(req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  if (ip) lead.client = crypto.createHmac("sha256", secret).update("client:" + ip).digest("hex").slice(0, 32);
  const body = JSON.stringify(lead);
  const ts = String(Math.floor(Date.now() / 1000));
  const sig = "sha256=" + crypto.createHmac("sha256", secret).update(ts + "." + body).digest("hex");
  // Talep takip numarası: imzadan türetilir; EVA aynı numarayı imzanın özetinden kendisi hesaplar (sitelead.py › ref).
  const ref = "AYX-" + crypto.createHash("sha256").update(sig).digest("hex").slice(0, 6).toUpperCase();

  try {
    const r = await fetch(process.env.EVA_LEAD_URL || DEFAULT_EVA_LEAD_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Ayvex-Ts": ts, "X-Ayvex-Signature": sig },
      body,
      redirect: "error", // imza başlıkları başka bir adrese taşınmasın
      signal: AbortSignal.timeout(8000),
    });
    if (r.ok) return send(res, 200, { ok: true, ref });
    console.error("EVA talebi reddetti:", r.status);
    return send(res, r.status === 429 ? 429 : 502, { ok: false, error: r.status === 429 ? "rate" : "unavailable" });
  } catch (e) {
    console.error("EVA'ya ulaşılamadı:", e && e.name);
    return send(res, 502, { ok: false, error: "unavailable" });
  }
};
