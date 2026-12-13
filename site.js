// AyveX ana sayfa davranışları: dil, menü, canlı pano, iş filtresi, proje planlayıcı, iletişim formu.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lang = () => (root.classList.contains("is-en") ? "en" : "tr");
  const L = (tr, en) => (lang() === "en" ? en : tr);

  // ─── Dil ──────────────────────────────────────────────────
  const SEO = {
    tr: {
      title: "AyveX Development · Web, mobil ve SaaS geliştirme stüdyosu",
      desc: "AyveX; web sitesi, mobil uygulama ve SaaS ürünlerini tasarlayıp geliştiren, yayına alan ve ayakta tutan bağımsız stüdyo. Projenizin süresini planlayıcıyla hemen görün.",
      og: "Kurduğumuz ürünler şu anda çalışıyor. Web, mobil ve SaaS projelerinizi fikirden yayına taşıyoruz.",
      locale: "tr_TR",
    },
    en: {
      title: "AyveX Development · Web, mobile and SaaS development studio",
      desc: "AyveX is an independent studio that designs, builds, launches and runs websites, mobile apps and SaaS products. See a timeline for your project in seconds.",
      og: "Everything we've built is running right now. We take web, mobile and SaaS products from idea to launch.",
      locale: "en_US",
    },
  };

  function applyLang(l, push) {
    root.classList.toggle("is-en", l === "en");
    root.lang = l;
    $$("[data-tr][data-en]").forEach((el) => { el.textContent = el.dataset[l]; });
    ["aria-label", "placeholder"].forEach((a) => {
      const k = a.replace(/-./g, (m) => m[1].toUpperCase());
      $$(`[data-${a}-${l}]`).forEach((el) => el.setAttribute(a, el.dataset[k + (l === "en" ? "En" : "Tr")]));
    });
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
    const s = SEO[l];
    document.title = s.title;
    $('meta[name="description"]')?.setAttribute("content", s.desc);
    $("#ogTitle")?.setAttribute("content", s.title);
    $("#ogDesc")?.setAttribute("content", s.og);
    $("#ogLocale")?.setAttribute("content", s.locale);
    const url = "https://ayvexdevelopment.com/" + (l === "en" ? "?lang=en" : "");
    $("#canonical")?.setAttribute("href", url);
    $("#ogUrl")?.setAttribute("content", url);
    if (push) {
      try { localStorage.setItem("ayvex-language", l); } catch { /* gizli sekme */ }
      document.cookie = `ayvex-language=${l}; Path=/; Max-Age=31536000; SameSite=Lax`;
      const u = new URL(location.href);
      if (l === "en") u.searchParams.set("lang", "en"); else u.searchParams.set("lang", "tr");
      history.replaceState(null, "", u.pathname + u.search + u.hash);
    }
    renderBoardText();
    plan();
  }
  $$("[data-lang]").forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang, true)));

  // ─── Üst çubuk ve menü ────────────────────────────────────
  const top = $("[data-top]");
  const sentinel = document.createElement("div");
  sentinel.style.cssText = "position:absolute;top:0;height:1px;width:1px";
  document.body.prepend(sentinel);
  new IntersectionObserver(([e]) => top.classList.toggle("is-scrolled", !e.isIntersecting)).observe(sentinel);

  const menuBtn = $("[data-menu-btn]");
  const menu = $("[data-menu]");
  const setMenu = (open) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    menuBtn.querySelector(".sr-only").innerHTML = open
      ? '<span class="t-tr">Menüyü kapat</span><span class="t-en" lang="en">Close menu</span>'
      : '<span class="t-tr">Menü</span><span class="t-en" lang="en">Menu</span>';
  };
  menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
  matchMedia("(min-width: 901px)").addEventListener("change", (m) => { if (m.matches) setMenu(false); });

  // bulunulan bölüm
  const navLinks = $$(".top-nav a");
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => {
        if (a.getAttribute("href") === "#" + e.target.id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((a) => { const s = $(a.getAttribute("href")); if (s) spy.observe(s); });

  // ─── Canlı pano ───────────────────────────────────────────
  let board = null; // son sonuç
  const fmtTime = (iso) => new Intl.DateTimeFormat(lang() === "en" ? "en-GB" : "tr-TR", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const stateOf = (it) => (!it.ok ? "down" : it.kind === "web" && it.ms > 2500 ? "slow" : "ok");

  function renderBoardText() {
    const sum = $("[data-board-sum]");
    if (!sum) return;
    if (board === "error") {
      sum.className = "board-sum";
      sum.textContent = L("şu an kontrol edilemedi", "couldn't check right now");
      $$("[data-status] [data-val]").forEach((v) => { v.textContent = "–"; });
      return;
    }
    if (!board) return;
    const up = board.items.filter((i) => i.ok).length;
    sum.className = "board-sum" + (up === board.items.length ? " is-ok" : "");
    sum.textContent = L(`${up}/${board.items.length} çalışıyor · ${fmtTime(board.checkedAt)}`, `${up}/${board.items.length} up · ${fmtTime(board.checkedAt)}`);
    board.items.forEach((it) => {
      const row = $(`[data-status="${it.slug}"]`);
      if (!row) return;
      const v = row.querySelector("[data-val]");
      if (!it.ok) v.textContent = it.error === "timeout" ? L("yanıt yok", "no response") : L("erişilemiyor", "unreachable");
      else v.textContent = it.kind === "play" ? L("yayında", "live") : `${it.ms} ms`;
    });
  }

  async function loadBoard() {
    try {
      const r = await fetch("/api/durum", { headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.json();
      const rows = data.items || [];
      board = data;
      rows.forEach((it, i) => {
        const row = $(`[data-status="${it.slug}"]`);
        if (!row) return;
        const set = () => {
          row.dataset.state = stateOf(it);
          if (!reduced) { row.classList.remove("just"); void row.offsetWidth; row.classList.add("just"); }
          renderBoardText();
        };
        reduced ? set() : setTimeout(set, 120 * i);
      });
      if (!rows.length) renderBoardText();
    } catch {
      board = "error";
      $$("[data-status]").forEach((r) => { r.dataset.state = "unknown"; });
      renderBoardText();
    }
  }
  if ($("[data-board]")) {
    loadBoard();
    setInterval(() => { if (!document.hidden) loadBoard(); }, 5 * 60 * 1000);
  }

  // ─── İş filtresi ──────────────────────────────────────────
  const filterBtns = $$("[data-filter]");
  filterBtns.forEach((b) => b.addEventListener("click", () => {
    const f = b.dataset.filter;
    filterBtns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $$(".case").forEach((c) => { c.hidden = f !== "all" && c.dataset.cat !== f; });
  }));

  // ─── Proje planlayıcı ─────────────────────────────────────
  // Süreler (hafta) SSS'deki rakamlara dayanır: kurumsal site 1–2, web uygulaması 3–6, web + mobil 6–10.
  const PLAN = {
    base: { website: [1, 2], saas: [3, 6], mobile: [4, 8], "web-mobile": [6, 10] },
    feat: { accounts: [0.5, 1], admin: [1, 2], payments: [1, 1.5], i18n: [0.5, 1], integrations: [1, 2], content: [0.5, 1] },
    startOffset: { asap: 0, "2-4-weeks": 3, "1-2-months": 6 },
  };
  const NAMES = {
    ptype: { website: ["Kurumsal / tanıtım sitesi", "Company / marketing site"], saas: ["Web uygulaması / SaaS", "Web app / SaaS"], mobile: ["Mobil uygulama", "Mobile app"], "web-mobile": ["Web + mobil ürün", "Web + mobile product"] },
    pfeat: { accounts: ["Kullanıcı hesabı", "User accounts"], admin: ["Yönetim paneli", "Admin panel"], payments: ["Ödeme / abonelik", "Payments"], i18n: ["Çoklu dil", "Multiple languages"], integrations: ["Entegrasyon", "Integrations"], content: ["İçerik yönetimi", "Content management"] },
    pstart: { asap: ["hemen", "right away"], "2-4-weeks": ["2–4 hafta içinde", "in 2–4 weeks"], "1-2-months": ["1–2 ay içinde", "in 1–2 months"] },
  };
  const nm = (group, v) => NAMES[group][v][lang() === "en" ? 1 : 0];
  const planner = $("[data-planner]");
  let lastPlan = null;

  function plan() {
    if (!planner) return;
    const fd = new FormData(planner);
    const type = fd.get("ptype") || "website";
    const feats = fd.getAll("pfeat");
    const designReady = fd.get("pdesign") === "yes";
    const start = fd.get("pstart") || "asap";
    // Toplam süre = temel + özellikler (keşif ve yayın dahil); tasarım hazırsa tasarım payı düşer.
    let [lo, hi] = PLAN.base[type];
    feats.forEach((f) => { lo += PLAN.feat[f][0]; hi += PLAN.feat[f][1]; });
    if (designReady) { lo *= 0.78; hi *= 0.78; }
    const wLo = Math.max(1, Math.round(lo)), wHi = Math.max(wLo + 1, Math.ceil(hi));
    $("[data-plan-weeks]").textContent = `${wLo}–${wHi}`;
    $$("[data-plan-mini-weeks]").forEach((el) => { el.textContent = `${wLo}–${wHi}`; });

    // aşamalar (iş günü): keşif 2–3 gün sabit, kalanı tasarım / geliştirme / yayın olarak bölünür
    const restLo = Math.max(wLo * 5 - 2, 3), restHi = Math.max(wHi * 5 - 3, 4);
    const share = designReady ? { design: 0, build: 0.82, launch: 0.18 } : { design: 0.28, build: 0.6, launch: 0.12 };
    const ph = { discovery: [2, 3] };
    ["design", "build", "launch"].forEach((k) => { ph[k] = [restLo * share[k], restHi * share[k]]; });
    const fmtLen = (a, b) => {
      if (b <= 7) { const x = Math.max(1, Math.round(a)), y = Math.max(x + 1, Math.round(b)); return L(`${x}–${y} gün`, `${x}–${y} days`); }
      const x = Math.max(1, Math.round(a / 5)), y = Math.max(x + 1, Math.round(b / 5));
      return L(`${x}–${y} hafta`, `${x}–${y} weeks`);
    };
    $$("[data-plan-bar] li").forEach((li) => {
      const p = ph[li.dataset.ph];
      li.hidden = p[1] === 0;
      li.style.setProperty("--w", String(Math.max((p[0] + p[1]) / 2, 1.5)));
      li.querySelector("[data-ph-len]").textContent = fmtLen(p[0], p[1]);
    });

    const off = PLAN.startOffset[start] || 0;
    const day = 864e5 * 7;
    const now = Date.now();
    const d1 = new Date(now + (off + wLo) * day), d2 = new Date(now + (off + wHi) * day);
    const fmt = new Intl.DateTimeFormat(lang() === "en" ? "en-GB" : "tr-TR", { day: "numeric", month: "long" });
    const fmtY = new Intl.DateTimeFormat(lang() === "en" ? "en-GB" : "tr-TR", { day: "numeric", month: "long", year: "numeric" });
    $("[data-plan-date]").textContent = L(
      `${start === "asap" ? "Hemen başlarsak" : "Seçtiğiniz başlangıçla"} yayın: ${fmt.format(d1)} – ${fmtY.format(d2)} arası`,
      `${start === "asap" ? "Starting now" : "With your start date"}, launch between ${fmt.format(d1)} and ${fmtY.format(d2)}`
    );
    lastPlan = { type, feats, designReady, start, wLo, wHi };
  }
  // telefonda sonuç kutusu soruların altında kalır: sorular görünürken altta küçük bir özet şeridi göster
  const mini = $("[data-plan-mini]");
  const out = $("[data-plan-out]");
  if (mini && out && planner && "IntersectionObserver" in window) {
    let inPlanner = false, outSeen = false;
    const sync = () => mini.classList.toggle("is-on", inPlanner && !outSeen && matchMedia("(max-width: 900px)").matches);
    new IntersectionObserver(([e]) => { inPlanner = e.isIntersecting; sync(); }, { rootMargin: "-30% 0px -30% 0px" }).observe(planner);
    new IntersectionObserver(([e]) => { outSeen = e.isIntersecting; sync(); }).observe(out);
  }
  if (planner) {
    planner.addEventListener("change", plan);
    planner.addEventListener("submit", (e) => e.preventDefault());
    plan();
  }

  // ─── İletişim formu ──────────────────────────────────────
  const form = $("[data-lead]");
  const sent = $("[data-sent]");
  const status = $("[data-status]");
  const chip = $("[data-plan-chip]");
  const openedAt = Date.now();
  let planText = "";

  function planSummary(p) {
    const parts = [nm("ptype", p.type)];
    if (p.feats.length) parts.push(p.feats.map((f) => nm("pfeat", f)).join(", "));
    parts.push(p.designReady ? L("tasarım hazır", "design ready") : L("tasarım dahil", "design included"));
    parts.push(L("başlangıç: ", "start: ") + nm("pstart", p.start));
    parts.push(L(`tahmini ${p.wLo}–${p.wHi} hafta`, `est. ${p.wLo}–${p.wHi} weeks`));
    return parts.join(" · ");
  }

  $("[data-plan-send]")?.addEventListener("click", () => {
    if (!lastPlan || !form) return;
    planText = planSummary(lastPlan);
    form.projectType.value = lastPlan.type;
    form.timeline.value = lastPlan.start;
    $("[data-plan-chip-text]").textContent = L("Plan eklendi: ", "Plan attached: ") + planText;
    chip.hidden = false;
    setTimeout(() => form.name.focus({ preventScroll: true }), reduced ? 0 : 600);
  });
  $("[data-plan-chip-clear]")?.addEventListener("click", () => { planText = ""; chip.hidden = true; });

  const setStatus = (msg, err) => { status.textContent = msg; status.classList.toggle("is-error", !!err); };

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const need = [form.name, form.email, form.projectType, form.message];
    let bad = null;
    need.forEach((f) => {
      const ok = f.name === "email" ? /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(f.value.trim()) : f.value.trim() !== "";
      f.setAttribute("aria-invalid", String(!ok));
      if (!ok && !bad) bad = f;
    });
    if (bad) {
      const what = { name: L("adınızı", "your name"), email: L("geçerli bir e-posta", "a valid email"), projectType: L("proje türünü", "the project type"), message: L("ne yapmak istediğinizi", "what you'd like to build") }[bad.name];
      setStatus(L(`Lütfen ${what} yazın.`, `Please add ${what}.`).replace("türünü yazın", "türünü seçin"), true);
      bad.focus();
      return;
    }
    const btn = $("[data-submit]");
    btn.disabled = true;
    setStatus(L("Gönderiliyor…", "Sending…"));
    const message = (planText ? `[${L("Planlayıcı", "Planner")}] ${planText}\n\n` : "") + form.message.value.trim();
    try {
      const r = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.value, email: form.email.value, company: form.company.value,
          projectType: form.projectType.value, budget: form.budget.value, timeline: form.timeline.value,
          message, lang: lang(), source: location.pathname + location.search, website: form.website.value,
          elapsed: Date.now() - openedAt,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.ok) throw Object.assign(new Error("lead"), { code: data.error || r.status });
      $("[data-sent-ref]").textContent = data.ref || "";
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
      form.reset();
      planText = ""; chip.hidden = true;
      setStatus("");
    } catch (err) {
      const mail = "ayvexdevelopment@gmail.com";
      setStatus(err.code === "rate"
        ? L(`Kısa sürede çok talep geldi. Lütfen birazdan tekrar deneyin ya da ${mail} adresine yazın.`, `Too many requests just now. Please try again shortly or email ${mail}.`)
        : L(`Talep şu an gönderilemedi. Bilgileriniz formda duruyor; tekrar deneyin ya da ${mail} adresine yazın.`, `We couldn't send that just now. Your details are still in the form; try again or email ${mail}.`), true);
    } finally {
      btn.disabled = false;
    }
  });
  form?.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid") === "true" && e.target.value.trim()) e.target.removeAttribute("aria-invalid"); });
  $("[data-sent-again]")?.addEventListener("click", () => { sent.hidden = true; form.hidden = false; form.name.focus(); });

  // e-posta kopyala
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      const old = b.innerHTML;
      b.textContent = L("Kopyalandı", "Copied");
      setTimeout(() => { b.innerHTML = old; }, 1600);
    } catch { /* izin yok: bağlantı zaten var */ }
  }));

  // eski sayfa bağlantıları (#contact, #work-zapfile…) yeni bölümlere gitsin
  const OLD = { "#work": "#isler", "#contact": "#iletisim", "#services": "#hizmetler", "#why": "#hizmetler", "#process": "#planla", "#faq": "#sss", "#hero": "#top", "#nur-vakti": "#is-nur-vakti" };
  const fixHash = () => {
    const h = location.hash;
    const to = OLD[h] || (h.startsWith("#work-") ? "#is-" + h.slice(6) : null);
    if (to && $(to)) { history.replaceState(null, "", to); $(to).scrollIntoView(); }
  };
  fixHash();
  addEventListener("hashchange", fixHash);

  $$("[data-year]").forEach((y) => { y.textContent = String(new Date().getFullYear()); });

  // ilk dil uygulaması (sınıf <head>'de kondu; metin ve öznitelikleri eşitle)
  applyLang(lang(), new URLSearchParams(location.search).has("lang"));
})();
