// Canlı durum panosu: yayındaki ürünleri kontrol eder ve sonucu JSON olarak verir.
// Adres listesi sabittir (ziyaretçi adres veremez). Sonuç Vercel CDN'inde 5 dk saklanır; yani her ürün en çok
// 5 dakikada bir kontrol edilir, ziyaretçi sayısı ne olursa olsun.
const TARGETS = [
  { slug: "nur-vakti", kind: "play", url: "https://play.google.com/store/apps/details?id=com.nurvakti.nur_vakti&hl=tr" },
  { slug: "zapfile", kind: "web", url: "https://www.zapfile.xyz/" },
  { slug: "hasimoglu", kind: "web", url: "https://hasimogluyapimantolama.com/" },
  { slug: "loguna", kind: "web", url: "https://loguna.com.tr/" },
  { slug: "fruit-merge", kind: "play", url: "https://play.google.com/store/apps/details?id=com.loguna.app&hl=tr" },
  { slug: "pulse", kind: "play", url: "https://play.google.com/store/apps/details?id=com.ayvex.pulse&hl=tr" },
];
const TIMEOUT_MS = 6000;

async function check(t) {
  const started = Date.now();
  try {
    const r = await fetch(t.url, {
      method: "GET",
      redirect: "follow",
      headers: { "User-Agent": "AyveX-durum/1.0 (+https://ayvexdevelopment.com)", Accept: "text/html" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const ms = Date.now() - started;
    // gövdeyi okumadan bağlantıyı bırak
    try { await r.body?.cancel(); } catch { /* yok say */ }
    return { slug: t.slug, kind: t.kind, ok: r.status < 400, code: r.status, ms };
  } catch (e) {
    return { slug: t.slug, kind: t.kind, ok: false, code: 0, ms: Date.now() - started, error: e && e.name === "TimeoutError" ? "timeout" : "network" };
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.statusCode = 405;
    return res.end();
  }
  const items = await Promise.all(TARGETS.map(check));
  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=300, stale-while-revalidate=600");
  res.end(JSON.stringify({ checkedAt: new Date().toISOString(), everyMinutes: 5, items }));
};
