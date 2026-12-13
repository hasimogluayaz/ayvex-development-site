# AyveX sitesi -> EVA bağlantısının ortak sırrını Vercel'e aktarır. Sır hiçbir yerde ekrana yazılmaz:
# sunucudaki setup-site.sh --emit çıktısı doğrudan "vercel env add" komutuna borulanır.
#
# Önce sunucuda bir kez:  ssh eva@100.123.26.104 "~/eva/setup-site.sh"
# Sonra bu klasörde:      powershell -ExecutionPolicy Bypass -File tools\eva-baglanti-kur.ps1
# Vercel CLI'nin bu projeye bağlı olması gerekir (bir kez: vercel link).
# Bu betik YAYIN YAPMAZ; ortam değişkeni bir sonraki Vercel yayınında etkin olur.

$ErrorActionPreference = "Stop"
$Sunucu = "eva@100.123.26.104"

Write-Host "SITE_LEAD_SECRET sunucudan alınıp Vercel'e (production) aktarılıyor..."
# Önce değişkene al (yazdırılmaz): doğrudan boruda Vercel, ssh çıktısı gelmeden boş değer sanabiliyor.
$sir = ssh $Sunucu "EVA_EMIT_OK=1 ~/eva/setup-site.sh --emit"
if (-not $sir -or $sir.Length -ne 64) { Write-Host "Sır alınamadı." -ForegroundColor Yellow; exit 1 }
$sir | vercel env add SITE_LEAD_SECRET production
$sir = $null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Aktarılamadı. Değişken zaten varsa önce: vercel env rm SITE_LEAD_SECRET production" -ForegroundColor Yellow
    exit 1
}
Write-Host "Tamam. Sunucuda Caddy ve EVA'yı yeniden başlatmayı unutma:"
Write-Host "  ssh $Sunucu `"cd eva && docker compose up -d --force-recreate eva-core caddy`""
