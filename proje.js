// Proje detay sayfaları: dil seçimi (ana sayfayla aynı tercih) ve görsel büyütme.
(() => {
  const KEY = "ayvex-language";
  const root = document.documentElement;
  const body = document.body;
  const desc = document.getElementById("pjDesc");

  const stored = () => {
    try { const v = localStorage.getItem(KEY); if (v === "tr" || v === "en") return v; } catch (_) {}
    const m = document.cookie.split(";").map((s) => s.trim()).find((s) => s.startsWith(KEY + "="));
    const c = m && m.split("=")[1];
    return c === "tr" || c === "en" ? c : null;
  };
  const fromUrl = () => {
    const v = new URLSearchParams(location.search).get("lang");
    return v === "tr" || v === "en" ? v : null;
  };

  const apply = (lang, persist) => {
    const en = lang === "en";
    root.classList.toggle("is-en", en);
    root.lang = en ? "en" : "tr";
    document.title = body.dataset[en ? "titleEn" : "titleTr"] || document.title;
    if (desc) desc.setAttribute("content", desc.dataset[en ? "en" : "tr"]);
    document.querySelectorAll(".lang-switch").forEach((s) => { s.dataset.activeLang = lang; });
    document.querySelectorAll("[data-pj-lang]").forEach((b) => {
      const on = b.dataset.pjLang === lang;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    document.querySelectorAll(".pj-shot[data-tr]").forEach((b) => {
      const alt = b.dataset[en ? "en" : "tr"];
      const img = b.querySelector("img");
      if (img) img.alt = alt;
      b.setAttribute("aria-label", alt + (en ? " – enlarge" : " – büyüt"));
    });
    if (persist) {
      try { localStorage.setItem(KEY, lang); } catch (_) {}
      document.cookie = `${KEY}=${lang}; path=/; max-age=31536000; SameSite=Lax`;
    }
  };

  apply(fromUrl() || stored() || "tr", false);
  document.querySelectorAll("[data-pj-lang]").forEach((b) =>
    b.addEventListener("click", () => apply(b.dataset.pjLang, true))
  );

  // galeri: yana kaydırılabiliyorsa ipucunu ve sağ kenar solmasını göster
  document.querySelectorAll(".pj-gallery-wrap").forEach((wrap) => {
    const list = wrap.querySelector(".pj-gallery");
    if (!list) return;
    const update = () => {
      const max = list.scrollWidth - list.clientWidth;
      wrap.classList.toggle("is-scrollable", max > 4);
      wrap.classList.toggle("is-at-end", list.scrollLeft >= max - 4);
    };
    list.addEventListener("scroll", () => { wrap.classList.add("is-scrolled"); update(); }, { passive: true });
    // ölçüm yerleşimden sonra yapılsın (açılışta zorunlu yeniden hesaplama olmasın)
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(update);
      ro.observe(list);
      list.querySelectorAll("li").forEach((li) => ro.observe(li));
    } else {
      window.addEventListener("load", update, { once: true });
    }
  });

  // görsel büyütme
  const dlg = document.getElementById("pjLightbox");
  if (!dlg || typeof dlg.showModal !== "function") return;
  const big = dlg.querySelector("img");
  let opener = null;
  document.querySelectorAll(".pj-shot").forEach((b) =>
    b.addEventListener("click", () => {
      opener = b;
      big.src = b.dataset.full;
      big.alt = b.querySelector("img")?.alt || "";
      dlg.showModal();
    })
  );
  dlg.querySelector(".pj-lightbox-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => { big.removeAttribute("src"); opener?.focus(); });
})();
