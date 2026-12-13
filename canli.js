// Ana sayfa: canlı ürün durumu (/api/durum) ve proje planlayıcı.
// Metinler script.js'teki çeviri sözlüğünden gelir; dil değişince "ayvex:lang" olayıyla yenilenir.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const lang = () => (document.documentElement.lang === "en" ? "en" : "tr");
  const L = (tr, en) => (lang() === "en" ? en : tr);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NAMES = { "nur-vakti": "Nur Vakti", zapfile: "ZapFile", hasimoglu: "Haşimoğlu Yapı", loguna: "Loguna", "fruit-merge": "Fruit Merge", pulse: "PULSE" };

  // ─── Canlı durum ─────────────────────────────────────────
  let live = null; // son sonuç ya da "error"
  const fmtTime = (iso) => new Intl.DateTimeFormat(lang() === "en" ? "en-GB" : "tr-TR", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

  function renderLive() {
    const sum = $("[data-live-text]");
    if (!live || live === "error") return; // hata olursa eski statik yazı kalır
    const up = live.items.filter((i) => i.ok);
    if (sum) {
      sum.textContent = up.length === live.items.length
        ? L(`Şu an canlı · ${up.length}/${live.items.length} ürün çalışıyor · ${fmtTime(live.checkedAt)} kontrolü`,
            `Live now · ${up.length}/${live.items.length} products up · checked ${fmtTime(live.checkedAt)}`)
        : L(`${up.length}/${live.items.length} ürün çalışıyor · ${fmtTime(live.checkedAt)} kontrolü`,
            `${up.length}/${live.items.length} products up · checked ${fmtTime(live.checkedAt)}`);
      sum.closest("[data-live-sum]")?.setAttribute("title", L(
        "Sunucumuz yayındaki ürünlerin adreslerini 5 dakikada bir kendiliğinden kontrol eder.",
        "Our server checks the live products' addresses automatically every 5 minutes."));
    }
    live.items.forEach((it) => {
      const chip = $(`[data-live="${it.slug}"]`);
      if (!chip) return;
      const slow = it.ok && it.kind === "web" && it.ms > 2500;
      chip.dataset.state = !it.ok ? "down" : slow ? "slow" : "ok";
      chip.querySelector("[data-live-val]").textContent = !it.ok
        ? L("Şu an erişilemiyor", "Unreachable right now")
        : it.kind === "play"
          ? L(`Google Play'de yayında · ${fmtTime(live.checkedAt)} kontrolü`, `Live on Google Play · checked ${fmtTime(live.checkedAt)}`)
          : L(`Şu an çalışıyor · ${it.ms} ms`, `Up right now · ${it.ms} ms`);
      chip.title = L(`${NAMES[it.slug] || it.slug}: ${fmtTime(live.checkedAt)} kontrolü`, `${NAMES[it.slug] || it.slug}: checked ${fmtTime(live.checkedAt)}`);
      chip.hidden = false;
    });
  }

  async function loadLive() {
    try {
      const r = await fetch("/api/durum", { headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(String(r.status));
      live = await r.json();
      if (!Array.isArray(live.items)) throw new Error("biçim");
    } catch {
      live = "error";
    }
    renderLive();
  }
  if ($("[data-live-sum]") || $("[data-live]")) {
    loadLive();
    setInterval(() => { if (!document.hidden) loadLive(); }, 5 * 60 * 1000);
  }

  // ─── Proje planlayıcı ────────────────────────────────────
  // Süreler (hafta) SSS'deki rakamlara dayanır: kurumsal site 1–2, web uygulaması 3–6, web + mobil 6–10.
  const PLAN = {
    base: { website: [1, 2], saas: [3, 6], mobile: [4, 8], "web-mobile": [6, 10] },
    feat: { accounts: [0.5, 1], admin: [1, 2], payments: [1, 1.5], i18n: [0.5, 1], integrations: [1, 2], content: [0.5, 1] },
    startOffset: { asap: 0, "2-4-weeks": 3, "1-2-months": 6 },
  };
  const OPT = {
    ptype: { website: ["Kurumsal / tanıtım sitesi", "Company / marketing site"], saas: ["Web uygulaması / SaaS", "Web app / SaaS"], mobile: ["Mobil uygulama", "Mobile app"], "web-mobile": ["Web + mobil ürün", "Web + mobile product"] },
    pfeat: { accounts: ["Kullanıcı hesabı", "User accounts"], admin: ["Yönetim paneli", "Admin panel"], payments: ["Ödeme / abonelik", "Payments"], i18n: ["Çoklu dil", "Multiple languages"], integrations: ["Entegrasyon", "Integrations"], content: ["İçerik yönetimi", "Content management"] },
    pstart: { asap: ["hemen", "right away"], "2-4-weeks": ["2–4 hafta içinde", "in 2–4 weeks"], "1-2-months": ["1–2 ay içinde", "in 1–2 months"] },
  };
  const nm = (g, v) => OPT[g][v][lang() === "en" ? 1 : 0];
  const planner = $("[data-planner]");
  let last = null;

  function plan() {
    if (!planner) return;
    const fd = new FormData(planner);
    const type = fd.get("ptype") || "website";
    const feats = fd.getAll("pfeat");
    const designReady = fd.get("pdesign") === "yes";
    const start = fd.get("pstart") || "asap";
    // toplam = temel + özellikler (keşif ve yayın dahil); tasarım hazırsa tasarım payı düşer
    let [lo, hi] = PLAN.base[type];
    feats.forEach((f) => { lo += PLAN.feat[f][0]; hi += PLAN.feat[f][1]; });
    if (designReady) { lo *= 0.78; hi *= 0.78; }
    const wLo = Math.max(1, Math.round(lo));
    const wHi = Math.max(wLo + 1, Math.ceil(hi));
    const weeks = `${wLo}–${wHi}`;
    const big = $("[data-plan-weeks]");
    if (big.textContent !== weeks) {
      big.textContent = weeks;
      if (!reduced) { big.classList.remove("is-bump"); void big.offsetWidth; big.classList.add("is-bump"); }
    }
    $$("[data-plan-mini-weeks]").forEach((el) => { el.textContent = weeks; });

    // aşamalar (iş günü): keşif 2–3 gün, kalanı tasarım / geliştirme / yayın
    const restLo = Math.max(wLo * 5 - 2, 3), restHi = Math.max(wHi * 5 - 3, 4);
    const share = designReady ? { design: 0, build: 0.82, launch: 0.18 } : { design: 0.28, build: 0.6, launch: 0.12 };
    const ph = { discovery: [2, 3] };
    ["design", "build", "launch"].forEach((k) => { ph[k] = [restLo * share[k], restHi * share[k]]; });
    const len = (a, b) => {
      if (b <= 7) { const x = Math.max(1, Math.round(a)), y = Math.max(x + 1, Math.round(b)); return L(`${x}–${y} gün`, `${x}–${y} days`); }
      const x = Math.max(1, Math.round(a / 5)), y = Math.max(x + 1, Math.round(b / 5));
      return L(`${x}–${y} hafta`, `${x}–${y} weeks`);
    };
    $$("[data-plan-bar] li").forEach((li) => {
      const p = ph[li.dataset.ph];
      li.hidden = p[1] === 0;
      li.style.setProperty("--w", String(Math.max((p[0] + p[1]) / 2, 1.5)));
      li.querySelector("[data-ph-len]").textContent = len(p[0], p[1]);
    });

    const off = PLAN.startOffset[start] || 0;
    const wk = 7 * 864e5, now = Date.now();
    const loc = lang() === "en" ? "en-GB" : "tr-TR";
    const d1 = new Intl.DateTimeFormat(loc, { day: "numeric", month: "long" }).format(new Date(now + (off + wLo) * wk));
    const d2 = new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric" }).format(new Date(now + (off + wHi) * wk));
    $("[data-plan-date]").textContent = L(
      `${start === "asap" ? "Hemen başlarsak" : "Seçtiğiniz başlangıçla"} yayın ${d1} – ${d2} arası.`,
      `${start === "asap" ? "Starting now" : "With your start date"}, launch between ${d1} and ${d2}.`
    );
    last = { type, feats, designReady, start, wLo, wHi };
  }

  const summary = (p) => [
    nm("ptype", p.type),
    ...(p.feats.length ? [p.feats.map((f) => nm("pfeat", f)).join(", ")] : []),
    p.designReady ? L("tasarım hazır", "design ready") : L("tasarım dahil", "design included"),
    L("başlangıç: ", "start: ") + nm("pstart", p.start),
    L(`tahmini ${p.wLo}–${p.wHi} hafta`, `est. ${p.wLo}–${p.wHi} weeks`),
  ].join(" · ");

  if (planner) {
    planner.addEventListener("change", plan);
    planner.addEventListener("submit", (e) => e.preventDefault());
    plan();

    // telefonda sonuç kutusu soruların altında kalır: sorular görünürken altta küçük bir özet şeridi
    const mini = $("[data-plan-mini]");
    const out = $("[data-plan-out]");
    if (mini && out && "IntersectionObserver" in window) {
      let inPlanner = false, outSeen = false;
      const sync = () => {
        const on = inPlanner && !outSeen && matchMedia("(max-width: 900px)").matches;
        mini.classList.toggle("is-on", on);
        document.body.classList.toggle("plan-mini-on", on);
      };
      new IntersectionObserver(([e]) => { inPlanner = e.isIntersecting; sync(); }, { rootMargin: "-30% 0px -30% 0px" }).observe(planner);
      new IntersectionObserver(([e]) => { outSeen = e.isIntersecting; sync(); }).observe(out);
    }
  }

  // planı iletişim formuna aktar
  const form = $("#leadForm");
  const chip = $("[data-plan-chip]");
  const setSelect = (sel, v) => {
    if (!sel) return;
    sel.value = v;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  };
  function showChip() {
    if (!form || !chip || !last || !form.dataset.plan) return;
    form.dataset.plan = summary(last);
    $("[data-plan-chip-text]").textContent = L("Plan eklendi: ", "Plan attached: ") + form.dataset.plan;
  }
  $("[data-plan-send]")?.addEventListener("click", () => {
    if (!form || !last) return;
    form.dataset.plan = summary(last);
    setSelect(form.querySelector('[name="projectType"]'), last.type);
    setSelect(form.querySelector('[name="timeline"]'), last.start);
    showChip();
    chip.hidden = false;
    setTimeout(() => form.querySelector('[name="name"]')?.focus({ preventScroll: true }), reduced ? 0 : 700);
  });
  $("[data-plan-chip-clear]")?.addEventListener("click", () => {
    delete form.dataset.plan;
    chip.hidden = true;
  });
  document.addEventListener("ayvex:lead-sent", () => { if (chip) chip.hidden = true; });

  document.addEventListener("ayvex:lang", () => {
    renderLive();
    plan();
    showChip();
  });
})();
