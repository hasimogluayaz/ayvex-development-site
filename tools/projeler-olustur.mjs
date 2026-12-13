// Proje detay sayfalarını üretir: projeler/<slug>.html (Vercel cleanUrls ile /projeler/<slug>).
// Kullanım (site kökünden): node tools/projeler-olustur.mjs
// İçerik tools/projeler-veri.mjs'den gelir; sayfaları elle düzenleme, veriyi düzenleyip yeniden üret.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECTS } from "./projeler-veri.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://ayvexdevelopment.com";
const OUT = path.join(ROOT, "projeler");
fs.mkdirSync(OUT, { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const bi = (o, tag = "span") => `<${tag} class="t-tr">${esc(o.tr)}</${tag}><${tag} class="t-en" lang="en">${esc(o.en)}</${tag}>`;
const dataBi = (o) => `data-tr="${esc(o.tr)}" data-en="${esc(o.en)}"`;

function gallery(p) {
  if (p.gallery.type === "phone") {
    return Array.from({ length: p.gallery.count }, (_, i) => {
      const src = `/assets/projeler/${p.slug}-ekran-${i + 1}.webp`;
      return `<li><button class="pj-shot pj-shot-phone" type="button" data-full="${src}" ${dataBi({ tr: `${p.gallery.alt.tr} ${i + 1}`, en: `${p.gallery.alt.en} ${i + 1}` })} aria-label="${esc(p.gallery.alt.tr)} ${i + 1} – büyüt"><img src="${src}" alt="${esc(p.gallery.alt.tr)} ${i + 1}" width="420" height="746" loading="lazy" decoding="async" /></button></li>`;
    }).join("\n            ");
  }
  const items = [
    { f: "masaustu-1", w: 1280, h: p.slug === "hasimoglu" ? 676 : 800, cls: "pj-shot-desk", alt: { tr: "ana sayfa, masaüstü", en: "home page, desktop" } },
    { f: "masaustu-2", w: 1280, h: p.slug === "hasimoglu" ? 604 : 800, cls: "pj-shot-desk", alt: { tr: "iç bölüm, masaüstü", en: "inner section, desktop" } },
    { f: "mobil-1", w: 520, h: p.slug === "hasimoglu" ? 860 : 1125, cls: "pj-shot-phone", alt: { tr: "mobil görünüm", en: "mobile view" } },
  ];
  return items.map((it) => {
    const src = `/assets/projeler/${p.slug}-${it.f}.webp`;
    const alt = `${p.name} – ${it.alt.tr}`;
    return `<li><button class="pj-shot ${it.cls}" type="button" data-full="${src}" ${dataBi({ tr: alt, en: `${p.name} – ${it.alt.en}` })} aria-label="${esc(alt)} – büyüt"><img src="${src}" alt="${esc(alt)}" width="${it.w}" height="${it.h}" loading="lazy" decoding="async" /></button></li>`;
  }).join("\n            ");
}

function showcase(p) {
  if (p.gallery.type === "phone") {
    const pick = p.slug === "nur-vakti" ? [4, 1, 3] : p.slug === "pulse" ? [1, 4, 2] : [3, 1, 2];
    return `<div class="pj-phones">
          ${pick.map((n, i) => `<div class="pj-phone pj-phone-${i + 1}"><img src="/assets/projeler/${p.slug}-ekran-${n}.webp" alt="${i === 1 ? esc(p.gallery.alt.tr) : ""}" width="420" height="746" ${i === 1 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" /></div>`).join("\n          ")}
        </div>`;
  }
  const h = p.slug === "hasimoglu" ? 676 : 800;
  const mh = p.slug === "hasimoglu" ? 860 : 1125;
  return `<div class="pj-browser">
          <div class="pj-browser-bar" aria-hidden="true"><span></span><span></span><span></span><em>${esc(new URL(p.link.href).host.replace(/^www\./, ""))}</em></div>
          <img src="/assets/projeler/${p.slug}-masaustu-1.webp" alt="${esc(p.name)} ana sayfası" width="1280" height="${h}" fetchpriority="high" decoding="async" />
        </div>
        <div class="pj-phone pj-phone-float"><img src="/assets/projeler/${p.slug}-mobil-1.webp" alt="${esc(p.name)} mobil görünümü" width="520" height="${mh}" loading="lazy" decoding="async" /></div>`;
}

function page(p, i) {
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const url = `${SITE}/projeler/${p.slug}`;
  const title = { tr: `${p.name} – ${p.kind.tr} | AyveX Development`, en: `${p.name} – ${p.kind.en} | AyveX Development` };
  const ogImage = p.gallery.type === "web" ? `${SITE}/assets/projeler/${p.slug}-masaustu-1.webp` : `${SITE}/assets/og-image.jpg`;
  const isApp = p.gallery.type === "phone";
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": isApp ? "MobileApplication" : "WebSite",
      name: p.name,
      description: p.summary.tr,
      url: p.link.href,
      ...(isApp ? { operatingSystem: "Android", applicationCategory: p.kind.en.includes("game") ? "GameApplication" : "LifestyleApplication", offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" } } : {}),
      creator: { "@type": "Organization", name: "AyveX Development", url: SITE },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Ana sayfa", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Projeler", item: `${SITE}/#work` },
        { "@type": "ListItem", position: 3, name: p.name, item: url },
      ],
    },
  ];

  return `<!DOCTYPE html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title.tr)}</title>
    <meta name="description" content="${esc(p.summary.tr)}" id="pjDesc" ${dataBi(p.summary)} />
    <meta name="theme-color" content="#050308" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="AyveX Development" />
    <meta property="og:title" content="${esc(title.tr)}" />
    <meta property="og:description" content="${esc(p.summary.tr)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${ogImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png" />
    <link rel="preload" href="/assets/fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/assets/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/site.css" />
    <link rel="stylesheet" href="/proje.css" />
    <script type="application/ld+json">${JSON.stringify(ld)}</script>
  </head>
  <body class="pj-body" style="--pj-accent: ${p.accent}; --pj-bg: ${p.bg};" data-title-tr="${esc(title.tr)}" data-title-en="${esc(title.en)}">
    <a class="skip-link" href="#icerik">${bi({ tr: "İçeriğe geç", en: "Skip to content" })}</a>
    <header class="pj-header">
      <a class="pj-brand" href="/" aria-label="AyveX Development ana sayfa"><img src="/assets/logo-80.webp" alt="AyveX" width="80" height="80" /></a>
      <a class="pj-back" href="/#isler" aria-label="Tüm projeler · All projects"><span aria-hidden="true">←</span> ${bi({ tr: "Tüm projeler", en: "All projects" })}</a>
      <div class="pj-header-end">
        <div class="lang-switch" role="group" aria-label="Dil seçimi · Language">
          <button class="lang-switch-button" type="button" data-pj-lang="tr" aria-label="TR – Türkçe" aria-pressed="true">TR</button>
          <button class="lang-switch-button" type="button" data-pj-lang="en" aria-label="EN – English" aria-pressed="false">EN</button>
        </div>
        <a class="pj-cta-small" href="/#iletisim">${bi({ tr: "Teklif al", en: "Get a quote" })}</a>
      </div>
    </header>

    <main id="icerik">
      <section class="pj-hero">
        <nav class="pj-crumbs" aria-label="Sayfa yolu"><a href="/">${bi({ tr: "Ana sayfa", en: "Home" })}</a><span aria-hidden="true">/</span><a href="/#isler">${bi({ tr: "Projeler", en: "Projects" })}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
        <div class="pj-hero-grid">
          <div class="pj-hero-copy">
            <p class="pj-tags"><span class="pj-tag pj-tag-live"><span class="pj-dot" aria-hidden="true"></span>${bi({ tr: "Yayında", en: "Live" })}</span><span class="pj-tag">${bi(p.kind)}</span><span class="pj-tag">${bi(p.owner)}</span></p>
            <h1>${p.icon ? `<img class="pj-icon" src="${p.icon}" alt="" width="64" height="64" />` : ""}<span>${esc(p.name)}</span></h1>
            <p class="pj-lead">${bi(p.summary)}</p>
            <div class="pj-actions">
              <a class="button button-primary pj-primary" href="${p.link.href}" target="_blank" rel="noreferrer">${bi(p.link.label)}</a>
              <a class="button button-ghost" href="/#iletisim">${bi({ tr: "Benzer bir proje başlat", en: "Start a similar project" })}</a>
            </div>
            <dl class="pj-meta">
              <div><dt>${bi({ tr: "Tür", en: "Type" })}</dt><dd>${bi(p.kind)}</dd></div>
              <div><dt>${bi({ tr: "Platform", en: "Platform" })}</dt><dd>${bi(p.platform)}</dd></div>
              <div><dt>${bi({ tr: "Kapsam", en: "Scope" })}</dt><dd>${bi({ tr: "Arayüz, geliştirme, yayın", en: "Interface, development, release" })}</dd></div>
            </dl>
          </div>
          <div class="pj-showcase${isApp ? " is-app" : ""}">
        ${showcase(p)}
          </div>
        </div>
      </section>
${p.facts.length ? `
      <section class="pj-facts" aria-label="Rakamlarla">
        ${p.facts.map((f) => `<div class="pj-fact"><strong>${esc(f.value)}</strong>${bi(f.label)}</div>`).join("\n        ")}
      </section>
` : ""}
      <section class="pj-section pj-overview">
        <div class="pj-overview-text">
          <p class="eyebrow">${bi({ tr: "Proje", en: "The project" })}</p>
          <h2>${bi({ tr: "Ne yaptık?", en: "What we built" })}</h2>
          ${p.overview.tr.map((t, k) => `<p>${bi({ tr: t, en: p.overview.en[k] })}</p>`).join("\n          ")}
          <div class="pj-stack">
            <h3>${bi({ tr: "Kullanılan teknolojiler", en: "Technology" })}</h3>
            <ul>${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
          </div>
        </div>
        <div class="pj-features">
          <h3>${bi({ tr: "Öne çıkanlar", en: "Highlights" })}</h3>
          <ul>
            ${p.features.map((f) => `<li>${bi(f)}</li>`).join("\n            ")}
          </ul>
        </div>
      </section>

      <section class="pj-section pj-gallery-wrap">
        <div class="pj-gallery-head">
          <h2>${bi({ tr: "Ekranlar", en: "Screens" })}</h2>
          <p class="pj-gallery-hint"><span class="pj-swipe" aria-hidden="true">⟷</span><span class="pj-hint-scroll">${bi({ tr: "Kaydırarak gezin, büyütmek için dokunun.", en: "Swipe to browse, tap to enlarge." })}</span><span class="pj-hint-tap">${bi({ tr: "Büyütmek için bir görsele dokunun.", en: "Tap an image to enlarge." })}</span></p>
        </div>
        <ul class="pj-gallery pj-gallery-${p.gallery.type}">
            ${gallery(p)}
        </ul>
      </section>

      <section class="pj-section pj-next">
        <a class="pj-next-card" href="/projeler/${prev.slug}" rel="prev">
          <small>${bi({ tr: "← Önceki proje", en: "← Previous project" })}</small>
          <strong>${esc(prev.name)}</strong>
          <span>${bi(prev.kind)}</span>
        </a>
        <a class="pj-next-card is-next" href="/projeler/${next.slug}" rel="next">
          <small>${bi({ tr: "Sonraki proje →", en: "Next project →" })}</small>
          <strong>${esc(next.name)}</strong>
          <span>${bi(next.kind)}</span>
        </a>
      </section>

      <section class="pj-section pj-cta">
        <h2>${bi({ tr: "Sıradaki proje sizinki olabilir.", en: "Your project could be next." })}</h2>
        <p>${bi({ tr: "Fikrinizi kısaca anlatın; kapsamı ve yol haritasını birlikte çıkaralım.", en: "Tell us briefly about your idea; we'll map out the scope and roadmap together." })}</p>
        <a class="button button-primary" href="/#iletisim">${bi({ tr: "Proje talebi gönder", en: "Send a project request" })}</a>
      </section>
    </main>

    <footer class="pj-footer">
      <a href="/"><img src="/assets/logo-80.webp" alt="" width="80" height="80" loading="lazy" /> AyveX Development</a>
      <nav aria-label="Alt bağlantılar"><a href="/#isler">${bi({ tr: "Projeler", en: "Projects" })}</a><a href="/privacy">${bi({ tr: "Gizlilik", en: "Privacy" })}</a><a href="/kvkk">KVKK</a></nav>
    </footer>

    <dialog class="pj-lightbox" id="pjLightbox" aria-label="Görsel">
      <button class="pj-lightbox-close" type="button" aria-label="Kapat · Close">✕</button>
      <img alt="" />
    </dialog>
    <script src="/proje.js" defer></script>
  </body>
</html>
`;
}

PROJECTS.forEach((p, i) => {
  fs.writeFileSync(path.join(OUT, `${p.slug}.html`), page(p, i));
  console.log("yazıldı:", `projeler/${p.slug}.html`);
});

// sitemap: proje sayfalarını ekle (varsa güncelle)
const smPath = path.join(ROOT, "sitemap.xml");
let sm = fs.readFileSync(smPath, "utf8").replace(/\s*<url>\s*<loc>[^<]*\/projeler\/[^<]*<\/loc>[\s\S]*?<\/url>/g, "");
const today = new Date().toISOString().slice(0, 10);
const entries = PROJECTS.map((p) => `  <url>\n    <loc>${SITE}/projeler/${p.slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`).join("\n");
sm = sm.replace("</urlset>", `${entries}\n</urlset>`);
fs.writeFileSync(smPath, sm);
console.log("sitemap.xml güncellendi");
