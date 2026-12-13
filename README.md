# AyveX Development – kurumsal site

ayvexdevelopment.com: iki dilli (TR/EN), derleme adımı olmayan statik site. Vercel'de yayında; `master` dalına her
push canlı yayın tetikler (Vercel Git bağlantısı).

## Dosyalar
- `index.html` sayfa, `styles.css` görsel sistem, `script.js` dil, animasyon, özel açılır listeler ve form.
- `api/lead.js` Vercel işlevi: iletişim formunu doğrular, imzalar (HMAC-SHA256) ve EVA'ya iletir.
  Ziyaretçiye `AYX-XXXXXX` takip numarası döner (imzanın özetinden; EVA aynı numarayı bildirimde gösterir).
- `api/durum.js` canlı durum: yayındaki 6 ürünün adresini kontrol eder, sonuç CDN'de 5 dk saklanır.
- `canli.js` ana sayfadaki canlı durum yazıları ve proje planlayıcı. Süre kuralları `PLAN` içinde
  (SSS'deki sürelere dayanır, fiyat göstermez); metinler `script.js` çeviri sözlüğünde (`planner.*`).
- `assets/` logolar (`logo-80/280.webp`), ikonlar, `og-image.jpg` (1200×630), proje görselleri (`-640` mobil sürüm),
  `fonts/` (Space Grotesk + Manrope, değişken woff2, latin + latin-ext; Google Fonts'a istek yok).
- `privacy.html`, `kvkk.html`, `terms.html`, `404.html`; `vercel.json` başlıklar (CSP), yönlendirmeler.
- `tools/` yerel araçlar (yayına gitmez, `.vercelignore`).

## Yerelde çalıştırma
```
node tools/dev-server.mjs 5173 --yerel-eva
```
Statik dosyalar + `vercel.json` başlıkları (CSP dahil) + `/api/lead`. `--yerel-eva` EVA'nın gerçek site talep modülünü
rastgele bir deneme sırrıyla yanında başlatır; form gönderilince EVA uygulamasına gidecek bildirim terminale yazılır.
Gerçek EVA'ya hiçbir şey gitmez. (EVA klasörü `../eva` olmalı.)

## İletişim formu → EVA
Form `POST /api/lead` → imzalı istek `https://k7m2q.ayvexdevelopment.com/hook/site-lead` → EVA uygulamasına butonlu
bildirim (Cevap taslağı · Görüşülüyor · Kazanıldı · Kayıp). EVA'ya ulaşılamazsa ziyaretçiye "E-posta ile gönder"
düğmesi çıkar (eski mailto taslağı), talep kaybolmaz. Bot koruması: gizli alan + 2,5 sn süre tuzağı; EVA tarafında
imza, 5 dk zaman penceresi, tekrar koruması ve saatlik sınır.

Kurulum (bir kez, yayından önce):
1. Sunucuda: `ssh eva@100.123.26.104 "~/eva/setup-site.sh"` (sırrı üretir, ekrana yazmaz)
2. PC'de bu klasörde: `powershell -ExecutionPolicy Bypass -File tools\eva-baglanti-kur.ps1` (sırrı Vercel'e aktarır)
3. EVA deploy + `docker compose up -d --force-recreate eva-core caddy`
4. Site yayını (Vercel). Sıra önemli: sır ve EVA hazır olmadan yayınlanırsa form yine çalışır ama e-posta yedeğine düşer.

## Yayın
Yayın, Ayaz'ın açık onayıyla yapılır: `master`'a push (Vercel otomatik yayınlar). Önce önizleme istenirse
`vercel` (production'a değil, önizleme adresine yayınlar).

## Proje detay sayfaları (`/projeler/<ad>`)
- İçerik tek dosyada: `tools/projeler-veri.mjs` (metinler TR/EN, rakamlar, özellikler, teknolojiler, galeri).
- Sayfaları üret: `node tools/projeler-olustur.mjs` → `projeler/*.html` yazılır ve `sitemap.xml` güncellenir.
  Üretilen HTML'i elle düzenleme; veriyi değiştirip yeniden üret.
- Görseller: `assets/projeler/<ad>-masaustu-N.webp`, `-mobil-1.webp`, `-ekran-N.webp` (Play ekranları).
- Stil ve davranış: `proje.css`, `proje.js` (dil tercihi ana sayfayla ortak, görsel büyütme).
- Kural: yalnız doğrulanabilir bilgi (canlı site, Play Store, proje deposu). Uydurma rakam ya da müşteri sözü yok.
- Yeni proje eklemek: veriye bir kayıt ekle, görselleri koy, üret; ana sayfadaki kartı da `/projeler/<ad>`'a bağla.
