// Ana sayfayı (index.html) üretir. Kullanım (site kökünden): node tools/site-olustur.mjs
// Proje içerikleri tools/projeler-veri.mjs'ten gelir; ana sayfaya özel metinler bu dosyada.
// Kural: uydurma rakam, müşteri sözü ya da sonuç metriği yazılmaz.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECTS } from "./projeler-veri.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const bi = (o, tag = "span") => `<${tag} class="t-tr">${esc(o.tr)}</${tag}><${tag} class="t-en" lang="en">${esc(o.en)}</${tag}>`;
// Yalnız metin alabilen yerler (option, başlık) için: içerik TR, JS dil değişince data-en'e geçer.
const swap = (o) => `data-tr="${esc(o.tr)}" data-en="${esc(o.en)}"`;
const T = (tr, en) => ({ tr, en });

const SITE = "https://ayvexdevelopment.com";
const EMAIL = "ayvexdevelopment@gmail.com";
const byslug = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]));

// Ana sayfadaki sıra, kategori ve görseller
const WORK = [
  { slug: "nur-vakti", cat: "mobile", art: "phones", imgs: ["phone-nur-vakti-1", "phone-nur-vakti-3", "phone-nur-vakti-4"], w: 460, h: 817 },
  { slug: "zapfile", cat: "web", art: "browser", img: "projeler/zapfile-masaustu-1", w: 1280, h: 800, host: "zapfile.xyz" },
  { slug: "loguna", cat: "web", art: "browser", img: "projeler/loguna-masaustu-1", small: "projeler/loguna-masaustu-1-640", w: 1280, h: 800, host: "loguna.com.tr" },
  { slug: "hasimoglu", cat: "web", wide: true, art: "browser", img: "projeler/hasimoglu-masaustu-1", small: "projeler/hasimoglu-masaustu-1-640", w: 1280, h: 676, host: "hasimogluyapimantolama.com" },
  { slug: "fruit-merge", cat: "mobile", art: "phones", imgs: ["phone-fruit-merge-1", "phone-fruit-merge-2"], w: 360, h: 640 },
  { slug: "pulse", cat: "mobile", art: "phones", imgs: ["phone-pulse-1", "phone-pulse-2"], w: 360, h: 640 },
];

// Canlı panodaki satırlar (api/durum.js ile aynı slug'lar)
const BOARD = [
  { slug: "nur-vakti", where: T("Google Play", "Google Play") },
  { slug: "zapfile", where: T("zapfile.xyz", "zapfile.xyz") },
  { slug: "loguna", where: T("loguna.com.tr", "loguna.com.tr") },
  { slug: "hasimoglu", where: T("hasimogluyapimantolama.com", "hasimogluyapimantolama.com") },
  { slug: "fruit-merge", where: T("Google Play", "Google Play") },
  { slug: "pulse", where: T("Google Play", "Google Play") },
];

const shortName = (p) => (p.slug === "hasimoglu" ? "Haşimoğlu Yapı" : p.slug === "pulse" ? "PULSE" : p.slug === "fruit-merge" ? "Fruit Merge" : p.name);

// ─── Bölümler ────────────────────────────────────────────────────────────────

const header = `
  <header class="top" data-top>
    <div class="top-in">
      <a class="brand" href="#top" aria-label="AyveX Development">
        <img src="/assets/logo-80.webp" alt="" width="32" height="32" />
        <span>AyveX</span>
      </a>
      <nav class="top-nav" aria-label="Ana menü" ${swapAttr("aria-label", T("Ana menü", "Main menu"))}>
        <a href="#isler">${bi(T("İşler", "Work"))}</a>
        <a href="#hizmetler">${bi(T("Hizmetler", "Services"))}</a>
        <a href="#planla">${bi(T("Planlayıcı", "Planner"))}</a>
        <a href="#sss">${bi(T("SSS", "FAQ"))}</a>
      </nav>
      <div class="top-end">
        <div class="lang" role="group" aria-label="Dil · Language">
          <button type="button" data-lang="tr" aria-pressed="true" aria-label="Türkçe">TR</button>
          <button type="button" data-lang="en" aria-pressed="false" aria-label="English">EN</button>
        </div>
        <a class="btn btn-small" href="#iletisim">${bi(T("Teklif al", "Get a quote"))}</a>
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobilMenu" data-menu-btn>
          <span class="sr-only">${bi(T("Menü", "Menu"))}</span><i></i><i></i>
        </button>
      </div>
    </div>
    <div class="mobile-menu" id="mobilMenu" hidden data-menu>
      <a href="#isler">${bi(T("İşler", "Work"))}</a>
      <a href="#hizmetler">${bi(T("Hizmetler", "Services"))}</a>
      <a href="#planla">${bi(T("Projenizi planlayın", "Plan your project"))}</a>
      <a href="#sss">${bi(T("Sık sorulanlar", "FAQ"))}</a>
      <a class="btn" href="#iletisim">${bi(T("Teklif al", "Get a quote"))}</a>
    </div>
  </header>`;

function swapAttr(attr, o) {
  return `data-${attr}-tr="${esc(o.tr)}" data-${attr}-en="${esc(o.en)}"`;
}

const boardRows = BOARD.map(({ slug, where }) => {
  const p = byslug[slug];
  return `
            <li class="board-row" data-status="${slug}" data-state="checking">
              <span class="dot" aria-hidden="true"></span>
              <a class="board-name" href="/projeler/${slug}">${esc(shortName(p))}</a>
              <span class="board-where">${bi(where)}</span>
              <span class="board-val" data-val>${bi(T("kontrol ediliyor", "checking"))}</span>
            </li>`;
}).join("");

const hero = `
    <section class="hero" id="top">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <h1>${bi(T("Kurduğumuz ürünler şu anda çalışıyor.", "Everything we've built is running right now."))}</h1>
          <p class="hero-lede">${bi(T(
            "AyveX; web sitesi, mobil uygulama ve SaaS ürünlerini tasarlayıp geliştiren, yayına alan ve sonrasında da ayakta tutan bağımsız bir stüdyo. Buradaki pano, yayındaki ürünlerimizin şu anki durumunu gösteriyor.",
            "AyveX is an independent studio that designs, builds, launches and then keeps running websites, mobile apps and SaaS products. The board here shows the current status of our live products."
          ))}</p>
          <div class="hero-cta">
            <a class="btn" href="#planla">${bi(T("Projenizi planlayın", "Plan your project"))}</a>
            <a class="btn btn-quiet" href="#isler">${bi(T("İşleri inceleyin", "See the work"))}</a>
          </div>
        </div>
        <aside class="board" aria-labelledby="boardTitle" data-board>
          <div class="board-head">
            <h2 id="boardTitle">${bi(T("Yayındaki ürünler", "Live products"))}</h2>
            <p class="board-sum" data-board-sum aria-live="polite">${bi(T("kontrol ediliyor…", "checking…"))}</p>
          </div>
          <ul class="board-list">${boardRows}
          </ul>
          <p class="board-foot" data-board-foot>${bi(T(
            "Sunucumuz bu adresleri 5 dakikada bir otomatik kontrol eder.",
            "Our server checks these addresses automatically every 5 minutes."
          ))}</p>
        </aside>
      </div>
    </section>`;

function workArt(w, p) {
  if (w.art === "browser") {
    const src = `/assets/${w.img}.webp`;
    const srcset = w.small ? `srcset="/assets/${w.small}.webp 640w, ${src} 1280w" sizes="(max-width: 900px) 92vw, 640px"` : "";
    return `
          <a class="art art-browser" href="/projeler/${p.slug}" tabindex="-1" aria-hidden="true">
            <span class="art-bar"><i></i><i></i><i></i><span>${esc(w.host)}</span></span>
            <img src="${src}" ${srcset} alt="" width="${w.w}" height="${w.h}" loading="lazy" decoding="async" />
          </a>`;
  }
  return `
          <a class="art art-phones n${w.imgs.length}" href="/projeler/${p.slug}" tabindex="-1" aria-hidden="true" style="--acc:${p.accent}">
            ${w.imgs.map((i) => `<img src="/assets/${i}.webp" alt="" width="${w.w}" height="${w.h}" loading="lazy" decoding="async" />`).join("\n            ")}
          </a>`;
}

const workItems = WORK.map((w, i) => {
  const p = byslug[w.slug];
  const facts = (p.facts || []).slice(0, 3).map((f) => `<div><dt>${esc(f.value)}</dt><dd>${bi(f.label)}</dd></div>`).join("");
  return `
        <article class="case${i === 0 ? " case-lead" : w.wide ? " case-wide" : ""}" id="is-${p.slug}" data-cat="${w.cat}" style="--acc:${p.accent}">
          <div class="case-copy">
            <p class="case-kind">${bi(p.kind)} <span class="case-owner">${bi(p.owner)}</span></p>
            <h3><a href="/projeler/${p.slug}">${esc(p.name)}</a></h3>
            <p class="case-sum">${bi(p.summary)}</p>
            ${facts ? `<dl class="case-facts">${facts}</dl>` : ""}
            <p class="case-links">
              <a class="link" href="/projeler/${p.slug}">${bi(T("Proje detayı", "Case study"))}</a>
              <a class="link link-out" href="${esc(p.link.href)}" target="_blank" rel="noopener">${bi(p.link.label)}<span aria-hidden="true">↗</span></a>
            </p>
          </div>${workArt(w, p)}
        </article>`;
}).join("");

const work = `
    <section class="sec" id="isler" aria-labelledby="islerTitle">
      <div class="wrap">
        <div class="sec-head">
          <h2 id="islerTitle">${bi(T("Seçili işler", "Selected work"))}</h2>
          <p>${bi(T(
            "Müşterilerimiz için kurduğumuz siteler ve platformlar ile kendi yayınladığımız uygulamalar ve oyunlar. Rakamlar ürünlerin kendisinden.",
            "Sites and platforms built for clients, plus apps and games we publish ourselves. The numbers come from the products themselves."
          ))}</p>
          <div class="filter" role="group" aria-label="Proje filtresi" ${swapAttr("aria-label", T("Proje filtresi", "Project filter"))}>
            <button type="button" data-filter="all" aria-pressed="true">${bi(T("Tümü", "All"))} <small>6</small></button>
            <button type="button" data-filter="web" aria-pressed="false">${bi(T("Web ve SaaS", "Web & SaaS"))} <small>3</small></button>
            <button type="button" data-filter="mobile" aria-pressed="false">${bi(T("Mobil ve oyun", "Mobile & games"))} <small>3</small></button>
          </div>
        </div>
        <div class="cases">${workItems}
        </div>
      </div>
    </section>`;

const SERVICES = [
  {
    t: T("Kurumsal ve tanıtım siteleri", "Company and marketing sites"),
    what: T("Hızlı açılan, arama motorlarında bulunan ve teklif getiren siteler. İçeriği siz de güncelleyebilirsiniz.", "Fast sites that get found in search and bring in enquiries. You can update the content yourself."),
    get: [T("Mobil öncelikli tasarım", "Mobile-first design"), T("SEO ve hız ayarları", "SEO and speed tuning"), T("İletişim formu ve ölçüm", "Contact form and analytics")],
    proof: ["hasimoglu"],
  },
  {
    t: T("Web uygulamaları ve SaaS", "Web apps and SaaS"),
    what: T("Kullanıcı hesabı, panel, dosya işleme ve raporlama gibi gerçek iş yükü taşıyan ürünler.", "Products that carry real work: accounts, dashboards, file processing and reporting."),
    get: [T("Bilgi mimarisi ve arayüz sistemi", "Information architecture and UI system"), T("Ölçeklenebilir altyapı", "Scalable infrastructure"), T("Yönetim paneli", "Admin panel")],
    proof: ["zapfile", "loguna"],
  },
  {
    t: T("Mobil uygulamalar ve oyunlar", "Mobile apps and games"),
    what: T("Android ve iOS için tasarımdan mağaza yayınına kadar; bildirim, widget ve akıllı saat dahil.", "Android and iOS from design to store release, including notifications, widgets and watch apps."),
    get: [T("Mağaza sayfası ve yayın süreci", "Store listing and release"), T("Çevrimdışı çalışma", "Offline support"), T("Çoklu dil", "Multiple languages")],
    proof: ["nur-vakti", "fruit-merge", "pulse"],
  },
  {
    t: T("Yayın, bakım ve büyüme", "Launch, care and growth"),
    what: T("Alan adı, SSL, sunucu, izleme ve güncellemeler. Yayından sonra ürün sahipsiz kalmaz.", "Domain, SSL, hosting, monitoring and updates. Your product is looked after once it's live."),
    get: [T("Çalışma süresi izleme", "Uptime monitoring"), T("Yedek ve güvenlik güncellemesi", "Backups and security updates"), T("Performans ve SEO ölçümü", "Performance and SEO reports")],
    proof: [],
  },
];

const services = `
    <section class="sec sec-alt" id="hizmetler" aria-labelledby="hizmetTitle">
      <div class="wrap">
        <div class="sec-head">
          <h2 id="hizmetTitle">${bi(T("Ne yapıyoruz", "What we do"))}</h2>
          <p>${bi(T(
            "Strateji, tasarım, yazılım ve yayın aynı ekipte. Tek muhatabınız olur, iş el değiştirirken kaybolmaz.",
            "Strategy, design, engineering and launch in one team. You have one point of contact and nothing gets lost in hand-offs."
          ))}</p>
        </div>
        <div class="svc" role="list">
          ${SERVICES.map((s) => `
          <div class="svc-row" role="listitem">
            <h3>${bi(s.t)}</h3>
            <p class="svc-what">${bi(s.what)}</p>
            <ul class="svc-get">${s.get.map((g) => `<li>${bi(g)}</li>`).join("")}</ul>
            <p class="svc-proof"><span class="svc-proof-label">${bi(T("Örnek", "Example"))}</span>${s.proof.length
              ? s.proof.map((sl) => `<a href="#is-${sl}">${esc(shortName(byslug[sl]))}</a>`).join("")
              : `<a href="#top">${bi(T("Canlı pano", "Live board"))}</a>`}</p>
          </div>`).join("")}
        </div>
      </div>
    </section>`;

// Planlayıcı: süreler SSS'deki rakamlara dayanır (site.js › PLAN). Fiyat göstermez.
const PTYPES = [
  { v: "website", t: T("Kurumsal / tanıtım sitesi", "Company / marketing site") },
  { v: "saas", t: T("Web uygulaması / SaaS", "Web app / SaaS") },
  { v: "mobile", t: T("Mobil uygulama", "Mobile app") },
  { v: "web-mobile", t: T("Web + mobil ürün", "Web + mobile product") },
];
const PFEATS = [
  { v: "accounts", t: T("Kullanıcı hesabı ve giriş", "User accounts and sign-in") },
  { v: "admin", t: T("Yönetim paneli", "Admin panel") },
  { v: "payments", t: T("Ödeme veya abonelik", "Payments or subscriptions") },
  { v: "i18n", t: T("Birden fazla dil", "Multiple languages") },
  { v: "integrations", t: T("Dış sistem entegrasyonu", "Third-party integrations") },
  { v: "content", t: T("İçerik yönetimi (blog, ürünler)", "Content management (blog, products)") },
];
const PSTART = [
  { v: "asap", t: T("Hemen", "Right away") },
  { v: "2-4-weeks", t: T("2–4 hafta içinde", "In 2–4 weeks") },
  { v: "1-2-months", t: T("1–2 ay içinde", "In 1–2 months") },
];

const planner = `
    <section class="sec" id="planla" aria-labelledby="planTitle">
      <div class="wrap plan">
        <div class="sec-head">
          <h2 id="planTitle">${bi(T("Projenizi planlayın", "Plan your project"))}</h2>
          <p>${bi(T(
            "Birkaç seçimle projenizin yaklaşık süresini ve aşamalarını görün. Hazır olduğunuzda bu planı tek tıkla bize gönderin; görüşmeye buradan başlarız.",
            "Make a few choices to see a rough timeline and the phases. When you're ready, send the plan to us in one click and we'll start the conversation from there."
          ))}</p>
        </div>
        <form class="plan-box" data-planner novalidate>
          <fieldset class="plan-q">
            <legend>${bi(T("Ne yapmak istiyorsunuz?", "What are you building?"))}</legend>
            <div class="opts">${PTYPES.map((o, i) => `
              <label class="opt"><input type="radio" name="ptype" value="${o.v}"${i === 0 ? " checked" : ""} /><span>${bi(o.t)}</span></label>`).join("")}
            </div>
          </fieldset>
          <fieldset class="plan-q">
            <legend>${bi(T("Hangileri gerekiyor?", "What does it need?"))} <small>${bi(T("birden fazla seçebilirsiniz", "pick any"))}</small></legend>
            <div class="opts">${PFEATS.map((o) => `
              <label class="opt opt-check"><input type="checkbox" name="pfeat" value="${o.v}" /><span>${bi(o.t)}</span></label>`).join("")}
            </div>
          </fieldset>
          <fieldset class="plan-q plan-q-row">
            <legend>${bi(T("Tasarımınız hazır mı?", "Do you have a design?"))}</legend>
            <div class="opts">
              <label class="opt"><input type="radio" name="pdesign" value="no" checked /><span>${bi(T("Hayır, tasarımı da siz yapın", "No, design it for us"))}</span></label>
              <label class="opt"><input type="radio" name="pdesign" value="yes" /><span>${bi(T("Evet, Figma dosyam var", "Yes, I have a Figma file"))}</span></label>
            </div>
          </fieldset>
          <fieldset class="plan-q plan-q-row">
            <legend>${bi(T("Ne zaman başlamak istersiniz?", "When would you like to start?"))}</legend>
            <div class="opts">${PSTART.map((o, i) => `
              <label class="opt"><input type="radio" name="pstart" value="${o.v}"${i === 0 ? " checked" : ""} /><span>${bi(o.t)}</span></label>`).join("")}
            </div>
          </fieldset>

          <div class="plan-out" id="planSonuc" aria-live="polite" data-plan-out>
            <p class="plan-total"><span data-plan-weeks>–</span> <span class="plan-unit">${bi(T("hafta", "weeks"))}</span></p>
            <p class="plan-date" data-plan-date></p>
            <ol class="plan-bar" data-plan-bar>
              <li data-ph="discovery"><b>${bi(T("Keşif", "Discovery"))}</b><span data-ph-len></span></li>
              <li data-ph="design"><b>${bi(T("Tasarım", "Design"))}</b><span data-ph-len></span></li>
              <li data-ph="build"><b>${bi(T("Geliştirme", "Build"))}</b><span data-ph-len></span></li>
              <li data-ph="launch"><b>${bi(T("Yayın", "Launch"))}</b><span data-ph-len></span></li>
            </ol>
            <p class="plan-note">${bi(T(
              "Tahmindir; kesin süre ve sabit fiyatlı teklif keşif görüşmesinden sonra yazılı gelir.",
              "This is an estimate. The exact timeline and a fixed-price quote come in writing after the discovery call."
            ))}</p>
            <a class="btn" href="#iletisim" data-plan-send>${bi(T("Bu planla teklif isteyin", "Request a quote with this plan"))}</a>
          </div>
        </form>
        <a class="plan-mini" href="#planSonuc" data-plan-mini aria-hidden="true" tabindex="-1">
          <span>${bi(T("Tahmini süre", "Estimate"))} <b data-plan-mini-weeks>–</b> ${bi(T("hafta", "weeks"))}</span>
          <span class="plan-mini-go">${bi(T("Planı gör", "See plan"))}</span>
        </a>

        <ol class="steps">
          <li><h3>${bi(T("Keşif görüşmesi", "Discovery call"))}</h3><p>${bi(T("45–60 dakikalık görüşmede hedefi, kapsamı ve başarı ölçütlerini netleştiririz. 2–3 gün içinde yazılı, sabit fiyatlı teklif gelir.", "In a 45–60 minute call we pin down the goal, scope and success measures. A written fixed-price quote follows within 2–3 days."))}</p></li>
          <li><h3>${bi(T("Tasarım", "Design"))}</h3><p>${bi(T("Önce yapı ve akış, sonra Figma'da görsel tasarım. Mobil ve masaüstü ekranları siz onaylamadan koda geçmeyiz.", "Structure and flows first, then visual design in Figma. Nothing is coded until you approve the mobile and desktop screens."))}</p></li>
          <li><h3>${bi(T("Geliştirme", "Build"))}</h3><p>${bi(T("Her hafta çalışan bir sürümü test adresinde görürsünüz. Hız, erişilebilirlik ve güvenlik geliştirmenin parçasıdır.", "You see a working version on a test address every week. Speed, accessibility and security are part of the build."))}</p></li>
          <li><h3>${bi(T("Yayın ve sonrası", "Launch and after"))}</h3><p>${bi(T("Yayın, alan adı, SSL ve izleme kurulumu. İlk ay ücretsiz destek, sonrasında isteğe bağlı aylık bakım.", "Release, domain, SSL and monitoring. The first month of support is free; monthly care is optional after that."))}</p></li>
        </ol>
      </div>
    </section>`;

const FAQ = [
  [T("Fiyatlandırma nasıl çalışıyor?", "How does pricing work?"), T("Sabit fiyat veriyoruz. Keşif görüşmesinden sonra kapsamı yazıya döker, işin tamamı için net bir teklif hazırlarız. Süreç içinde sürpriz ek ücret çıkmaz; kapsam değişirse önce yazılı olarak konuşuruz.", "We work to a fixed price. After the discovery call we write up the scope and quote for the whole job. There are no surprise extras; if the scope changes, we agree it in writing first.")],
  [T("Bir proje ne kadar sürer?", "How long does a project take?"), T("Kurumsal site genelde 1–2 hafta, özellikli bir web uygulaması 3–6 hafta, web ve mobil birlikte 6–10 hafta sürer. Yukarıdaki planlayıcı seçimlerinize göre daha yakın bir tahmin verir.", "A company site usually takes 1–2 weeks, a feature-rich web app 3–6 weeks and web plus mobile 6–10 weeks. The planner above gives a closer estimate for your choices.")],
  [T("Yayından sonra destek veriyor musunuz?", "Do you support the product after launch?"), T("Evet. İlk ay hata düzeltmeleri ücretsiz. Sonrasında içerik güncellemesi, güvenlik, yedek ve aylık rapor içeren bakım paketi alabilirsiniz.", "Yes. Bug fixes are free for the first month. After that you can choose a care plan covering content updates, security, backups and a monthly report.")],
  [T("Kodun ve hesapların sahibi kim?", "Who owns the code and accounts?"), T("Siz. Kod, alan adı, sunucu ve mağaza hesapları sizin adınıza açılır. İsterseniz işi daha sonra başka bir ekiple sürdürebilirsiniz.", "You do. The code, domain, hosting and store accounts are set up in your name, and you can continue with another team later if you wish.")],
  [T("Tasarımım hazır, yalnız geliştirme yapar mısınız?", "I already have a design. Can you just build it?"), T("Yaparız. Figma dosyanız varsa doğrudan geliştirme ve yayın aşamalarından başlarız; tasarımdaki eksik durumları (boş ekran, hata, yükleniyor) da tamamlarız.", "Yes. If you have a Figma file we start from build and launch, and we fill in the states designs often miss, such as empty, error and loading screens.")],
  [T("Uzaktan mı çalışıyorsunuz?", "Do you work remotely?"), T("Evet. İstanbul'dayız; görüşmeleri Google Meet ile yapıyor, ilerlemeyi her hafta paylaştığımız test adresinden gösteriyoruz.", "Yes. We're based in Istanbul, hold calls on Google Meet and share progress every week on a test address.")],
];

const faq = `
    <section class="sec sec-alt" id="sss" aria-labelledby="sssTitle">
      <div class="wrap faq">
        <div class="sec-head">
          <h2 id="sssTitle">${bi(T("Sık sorulanlar", "Common questions"))}</h2>
          <p>${bi(T("Sorunuz burada yoksa formdan yazın; 24 saat içinde cevaplıyoruz.", "If your question isn't here, write to us; we reply within 24 hours."))}</p>
        </div>
        <div class="faq-list">${FAQ.map(([q, a]) => `
          <details>
            <summary>${bi(q)}</summary>
            <p>${bi(a)}</p>
          </details>`).join("")}
        </div>
      </div>
    </section>`;

const opt = (v, o) => `<option value="${v}" ${swap(o)}>${esc(o.tr)}</option>`;

const contact = `
    <section class="sec" id="iletisim" aria-labelledby="iletisimTitle">
      <div class="wrap contact">
        <div class="contact-side">
          <h2 id="iletisimTitle">${bi(T("Projenizi anlatın", "Tell us about your project"))}</h2>
          <p>${bi(T("Formu doldurmak birkaç dakika sürer. Sonrasında şunlar olur:", "The form takes a few minutes. Here's what happens next:"))}</p>
          <ol class="next">
            <li>${bi(T("Talebiniz bize anında ulaşır ve size bir takip numarası verilir.", "Your request reaches us instantly and you get a reference number."))}</li>
            <li>${bi(T("24 saat içinde sorularımızla ve ilk değerlendirmemizle döneriz.", "Within 24 hours we reply with our questions and a first assessment."))}</li>
            <li>${bi(T("Keşif görüşmesinden sonra yazılı, sabit fiyatlı teklif göndeririz.", "After the discovery call we send a written, fixed-price quote."))}</li>
          </ol>
          <p class="contact-mail">${bi(T("Doğrudan yazmak isterseniz", "Prefer email?"))}<br /><a href="mailto:${EMAIL}">${EMAIL}</a>
            <button class="copy" type="button" data-copy="${EMAIL}">${bi(T("Kopyala", "Copy"))}</button></p>
        </div>

        <form class="form" id="leadForm" novalidate data-lead>
          <div class="plan-chip" data-plan-chip hidden>
            <span data-plan-chip-text></span>
            <button type="button" data-plan-chip-clear>${bi(T("Planı kaldır", "Remove plan"))}</button>
          </div>
          <div class="f2">
            <label class="fld"><span>${bi(T("Adınız", "Your name"))}</span>
              <input name="name" autocomplete="name" required maxlength="100" /></label>
            <label class="fld"><span>${bi(T("E-posta", "Email"))}</span>
              <input name="email" type="email" autocomplete="email" required maxlength="200" inputmode="email" /></label>
          </div>
          <div class="f2">
            <label class="fld"><span>${bi(T("Şirket veya marka", "Company or brand"))} <small>${bi(T("isteğe bağlı", "optional"))}</small></span>
              <input name="company" autocomplete="organization" maxlength="120" /></label>
            <label class="fld"><span>${bi(T("Proje türü", "Project type"))}</span>
              <select name="projectType" required>
                ${opt("", T("Seçin", "Choose"))}
                ${opt("website", T("Kurumsal web sitesi", "Company website"))}
                ${opt("saas", T("Web uygulaması / SaaS", "Web app / SaaS"))}
                ${opt("mobile", T("Mobil uygulama", "Mobile app"))}
                ${opt("web-mobile", T("Web + mobil ürün", "Web + mobile product"))}
                ${opt("other", T("Diğer", "Other"))}
              </select></label>
          </div>
          <div class="f2">
            <label class="fld"><span>${bi(T("Bütçe aralığı", "Budget range"))} <small>${bi(T("isteğe bağlı", "optional"))}</small></span>
              <select name="budget">
                ${opt("", T("Henüz net değil", "Not sure yet"))}
                ${opt("under-50k", T("50.000 TL altı", "Under 50,000 TRY"))}
                ${opt("50-150k", T("50.000 – 150.000 TL", "50,000 – 150,000 TRY"))}
                ${opt("150-300k", T("150.000 – 300.000 TL", "150,000 – 300,000 TRY"))}
                ${opt("300k-plus", T("300.000 TL üzeri", "Over 300,000 TRY"))}
              </select></label>
            <label class="fld"><span>${bi(T("Başlangıç", "Start"))} <small>${bi(T("isteğe bağlı", "optional"))}</small></span>
              <select name="timeline">
                ${opt("", T("Seçin", "Choose"))}
                ${opt("asap", T("Hemen / bu hafta", "Right away"))}
                ${opt("2-4-weeks", T("2–4 hafta içinde", "In 2–4 weeks"))}
                ${opt("1-2-months", T("1–2 ay içinde", "In 1–2 months"))}
                ${opt("planning", T("Planlama aşamasındayım", "Still planning"))}
              </select></label>
          </div>
          <label class="fld"><span>${bi(T("Ne yapmak istiyorsunuz?", "What would you like to build?"))}</span>
            <textarea name="message" rows="5" required maxlength="4000" ${swapAttr("placeholder", T("Hedefiniz, olmazsa olmaz özellikler ve şu anki durum (varsa mevcut site, tasarım ya da rakip örnekleri).", "Your goal, must-have features and where things stand today (current site, designs or reference examples)."))}></textarea></label>
          <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off" /></label>
          <p class="form-note">${bi(T("Bilgileriniz yalnızca bu talebe yanıt vermek için kullanılır.", "Your details are used only to reply to this request."))} <a href="/kvkk">${bi(T("KVKK aydınlatma metni", "Privacy notice (KVKK)"))}</a></p>
          <button class="btn btn-wide" type="submit" data-submit>${bi(T("Talebi gönder", "Send request"))}</button>
          <p class="form-status" role="status" data-status></p>
        </form>

        <div class="sent" data-sent hidden tabindex="-1">
          <p class="sent-ref" data-sent-ref></p>
          <h3>${bi(T("Talebiniz bize ulaştı.", "We've got your request."))}</h3>
          <p>${bi(T("24 saat içinde e-postanıza dönüyoruz. Yazışırken bu numarayı kullanabilirsiniz.", "We'll reply to your email within 24 hours. You can quote this number in any message."))}</p>
          <button class="btn btn-quiet" type="button" data-sent-again>${bi(T("Yeni talep gönder", "Send another request"))}</button>
        </div>
      </div>
    </section>`;

const footer = `
  <footer class="foot">
    <div class="wrap foot-in">
      <div class="foot-brand">
        <a class="brand" href="#top" aria-label="AyveX Development"><img src="/assets/logo-80.webp" alt="" width="28" height="28" /><span>AyveX Development</span></a>
        <p>${bi(T("Web, mobil ve SaaS ürünlerini tasarlayıp kuran bağımsız stüdyo. İstanbul.", "An independent studio designing and building web, mobile and SaaS products. Istanbul."))}</p>
      </div>
      <nav class="foot-col" aria-label="Projeler" ${swapAttr("aria-label", T("Projeler", "Projects"))}>
        <h2>${bi(T("Projeler", "Projects"))}</h2>
        ${PROJECTS.map((p) => `<a href="/projeler/${p.slug}">${esc(shortName(p))}</a>`).join("\n        ")}
      </nav>
      <nav class="foot-col" aria-label="Site" >
        <h2>${bi(T("Site", "Site"))}</h2>
        <a href="#hizmetler">${bi(T("Hizmetler", "Services"))}</a>
        <a href="#planla">${bi(T("Planlayıcı", "Planner"))}</a>
        <a href="#sss">${bi(T("Sık sorulanlar", "FAQ"))}</a>
        <a href="#iletisim">${bi(T("İletişim", "Contact"))}</a>
      </nav>
      <nav class="foot-col" aria-label="Yasal" ${swapAttr("aria-label", T("Yasal", "Legal"))}>
        <h2>${bi(T("Yasal", "Legal"))}</h2>
        <a href="/kvkk">${bi(T("KVKK aydınlatma metni", "KVKK notice"))}</a>
        <a href="/privacy">${bi(T("Gizlilik", "Privacy"))}</a>
        <a href="/terms">${bi(T("Kullanım şartları", "Terms"))}</a>
      </nav>
    </div>
    <div class="wrap"><div class="foot-base">
      <p>© <span data-year>2026</span> AyveX Development</p>
      <p>${bi(T("Bu site çerez veya izleyici kullanmaz; yalnız dil tercihiniz tarayıcınızda saklanır.", "This site uses no tracking cookies; only your language choice is stored in your browser."))}</p>
    </div></div>
  </footer>`;

// ─── Sayfa ───────────────────────────────────────────────────────────────────

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q.tr, acceptedAnswer: { "@type": "Answer", text: a.tr } })),
};
const orgSchema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "AyveX Development",
  url: SITE + "/",
  logo: SITE + "/assets/logo-280.webp",
  image: SITE + "/assets/og-image.jpg",
  email: EMAIL,
  areaServed: ["TR", "Worldwide"],
  address: { "@type": "PostalAddress", addressLocality: "İstanbul", addressCountry: "TR" },
  description: "Web sitesi, mobil uygulama ve SaaS ürünlerini tasarlayıp geliştiren bağımsız stüdyo.",
};

const html = `<!DOCTYPE html>
<html lang="tr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>AyveX Development · Web, mobil ve SaaS geliştirme stüdyosu</title>
    <meta name="description" content="AyveX; web sitesi, mobil uygulama ve SaaS ürünlerini tasarlayıp geliştiren, yayına alan ve ayakta tutan bağımsız stüdyo. Projenizin süresini planlayıcıyla hemen görün." />
    <link rel="canonical" href="${SITE}/" id="canonical" />
    <link rel="alternate" hreflang="tr" href="${SITE}/" />
    <link rel="alternate" hreflang="en" href="${SITE}/?lang=en" />
    <link rel="alternate" hreflang="x-default" href="${SITE}/" />
    <meta name="theme-color" content="#08080d" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="AyveX Development" />
    <meta property="og:title" content="AyveX Development · Web, mobil ve SaaS geliştirme stüdyosu" id="ogTitle" />
    <meta property="og:description" content="Kurduğumuz ürünler şu anda çalışıyor. Web, mobil ve SaaS projelerinizi fikirden yayına taşıyoruz." id="ogDesc" />
    <meta property="og:url" content="${SITE}/" id="ogUrl" />
    <meta property="og:image" content="${SITE}/assets/og-image.jpg" />
    <meta property="og:locale" content="tr_TR" id="ogLocale" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />
    <link rel="preload" href="/assets/fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/assets/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/site.css" />
    <script>
      // Dil, ilk boyamadan önce: ?lang > kayıtlı tercih > tarayıcı
      (function () {
        var q = new URLSearchParams(location.search).get("lang"), s = null;
        try { s = localStorage.getItem("ayvex-language"); } catch (e) {}
        var l = q === "en" || q === "tr" ? q : s === "en" || s === "tr" ? s : (navigator.language || "").toLowerCase().indexOf("tr") === 0 ? "tr" : "tr";
        if (l === "en") { document.documentElement.classList.add("is-en"); document.documentElement.lang = "en"; }
      })();
    </script>
    <script type="application/ld+json">${JSON.stringify(orgSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
  </head>
  <body>
    <a class="skip" href="#main">${bi(T("İçeriğe geç", "Skip to content"))}</a>
${header}
    <main id="main">
${hero}
${work}
${services}
${planner}
${faq}
${contact}
    </main>
${footer}
    <script src="/site.js" defer></script>
  </body>
</html>
`;

fs.writeFileSync(path.join(root, "index.html"), html);
console.log("yazıldı: index.html", Math.round(html.length / 1024) + " KB");
