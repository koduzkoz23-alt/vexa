# Vexa AI — Kali Linux Uzaktan Yönetim, Dağıtım ve API/Performans Test Rehberi

Bu rehber, mevcut **Firebase Authentication**, **Firestore** koleksiyonları (`kullanicilar`, `mesajlar`, `system_logs`, `hata_bildirimleri`, `dosyalar`) ve **`model_router.php`** (3 katmanlı DeepSeek / OpenAI yönlendirici) yapısını koruyarak **Vexa AI** uygulamasını Kali Linux terminalinden güvenli biçimde yönetmek, çalıştırmak ve test etmek için hazırlanmıştır.

---

## 1. Eklenen ve Güncellenen Dosyalar

| Dosya | Görev |
| :--- | :--- |
| `health.php` | PHP sürümünü, eklenti durumunu (`curl`, `json`, `mbstring`, `openssl`), ortam değişkenlerinin **değerini sızdırmadan** yalnızca `defined`/`missing` durumunu ve yanıt gecikmesini (`latencyMs`) JSON olarak döndürür. |
| `router.php` | `php -S localhost:8000 router.php` ile çalıştırıldığında `.htaccess` okumayan yerleşik PHP sunucusunda `.env` ve gizli dosyalara erişimi `403` ile engeller; `/api/health`, `health.php`, `model_router.php` ve SPA rotalarını yönetir. |
| `.htaccess` | Apache sunucularda dizin listelemeyi kapatır, `.env`, `.env.*`, `.htaccess`, `.git`, `firestore.rules`, `package.json` gibi dosyalara web erişimini `Require all denied` ile engeller ve `/api/health -> health.php` yönlendirmesi yapar. |
| `.env.example` | Gerçek anahtar içermeyen örnek ortam değişkeni şablonu (`GEMINI_API_KEY`, `APP_URL`, `VITE_GOOGLE_MAPS_API_KEY`, `DEEPSEEK_API_KEY`, `OPENAI_API_KEY`, `DEEPSEEK_BASE_URL`, `OPENAI_BASE_URL`). |
| `server.ts` | Express/Vite sunucusunda `.env*` ve gizli dosya isteklerini `403` ile engeller; `/api/health` ucunu `latencyMs`, runtime bilgisi ve gizli değer içermeyen `env` durum haritasıyla zenginleştirir. |
| `scripts/kali_vexa_ops.sh` | Kali Linux terminalinden sağlık kontrolü, `.env` güvenlik doğrulaması ve `model_router.php` katman (`fast` / `balanced` / `deep`) gecikme ölçümü yapan otomasyon betiği. |

---

## 2. Güvenli Ortam Yapılandırması (.env)

1. Kali Linux terminalinde örnek dosyadan kendi `.env` dosyanızı oluşturun (`.gitignore` `.env*` dosyalarını Git takibi dışında tutar):

```bash
cp .env.example .env
chmod 600 .env
nano .env
```

2. `.env` dosyasına yalnızca kendi anahtarlarınızı girin (kod içine asla yazmayın):

```dotenv
GEMINI_API_KEY="gercek_anahtariniz"
DEEPSEEK_API_KEY="gercek_deepseek_anahtariniz"
OPENAI_API_KEY="gercek_openai_anahtariniz"
APP_URL="https://uygulama-adresiniz"
VITE_GOOGLE_MAPS_API_KEY="opsiyonel_harita_anahtari"
```

3. **Nginx kullanıyorsanız** site yapılandırmanıza şu koruma bloğunu ekleyin:

```nginx
location ~ /\.(?!well-known).* {
    deny all;
    return 403;
}

location ~* ^/(firestore\.rules|firebase-.*\.json|security_spec\.md|package.*\.json|bun\.lock|router\.php|server\.ts) {
    deny all;
    return 403;
}
```

---

## 3. Kali Linux Üzerinde Yerel Çalıştırma

### A) Yerel PHP Sunucusu (`php -S localhost:8000`)

Gerekli PHP paketlerini kurun (ilk kurulumda):

```bash
sudo apt update && sudo apt install -y php-cli php-curl php-mbstring curl jq
```

Üretim dosyalarını derleyip `.env` değişkenlerini yükleyerek güvenli `router.php` ile başlatın:

```bash
npm run build
set -a && source .env && set +a
php -S localhost:8000 router.php
```

> **Not:** Yerel ağdaki başka bir cihazdan veya test aracından erişmek için `localhost` yerine `0.0.0.0:8000` kullanabilirsiniz. Doğrudan `php -S localhost:8000` yerine sonuna `router.php` eklemek `.env` dosyasının tarayıcıdan indirilmesini engellemek için kritik önem taşır.

### B) Node.js / Express + Vite Sunucusu

```bash
npm install
npm run build
npm start
```

---

## 4. Kali Linux Terminalinden Hızlı `curl` Test Komutları

### 1) Sağlık ve Gecikme Kontrolü (`health.php` ve `/api/health`)

```bash
# PHP sağlık ucu (çıktı ve toplam süre)
curl -sS -w "\nHTTP: %{http_code} | TTFB: %{time_starttransfer}s | Toplam: %{time_total}s\n" \
  http://localhost:8000/health.php | jq .

# Node/Express veya router.php üzerinden /api/health
curl -sS -w "\nHTTP: %{http_code} | TTFB: %{time_starttransfer}s | Toplam: %{time_total}s\n" \
  http://localhost:8000/api/health
```

### 2) `.env` Web Erişim Engelini Doğrulama (`403 Forbidden` beklenir)

```bash
curl -i http://localhost:8000/.env
curl -i http://localhost:8000/.htaccess
```

### 3) `model_router.php` Katman (`fast` / `balanced` / `deep`) Performans Testi

```bash
# FAST katmanı (deepseek-flash -> gpt-6-luna)
curl -sS -X POST http://localhost:8000/model_router.php \
  -H "Content-Type: application/json" \
  -d '{"mode":"fast","prompt":"Merhaba, tek cümleyle yanıt ver."}' \
  -w "\n[fast] HTTP=%{http_code} | TTFB=%{time_starttransfer}s | Toplam=%{time_total}s\n"

# BALANCED katmanı (deepseek-v4-pro -> gpt-6.2-sol)
curl -sS -X POST http://localhost:8000/model_router.php \
  -H "Content-Type: application/json" \
  -d '{"mode":"balanced","prompt":"REST API sağlık kontrolü için en iyi 3 pratiği özetle."}' \
  -w "\n[balanced] HTTP=%{http_code} | TTFB=%{time_starttransfer}s | Toplam=%{time_total}s\n"

# DEEP katmanı (gpt-6.3-astra -> deepseek-v4-pro)
curl -sS -X POST http://localhost:8000/model_router.php \
  -H "Content-Type: application/json" \
  -d '{"mode":"deep","prompt":"Dağıtık önbellek tutarlılığı için mimari riskleri analiz et."}' \
  -w "\n[deep] HTTP=%{http_code} | TTFB=%{time_starttransfer}s | Toplam=%{time_total}s\n"
```

### 4) Tek Komutta Toplu Test Betiği (`kali_vexa_ops.sh`)

```bash
chmod +x scripts/kali_vexa_ops.sh
./scripts/kali_vexa_ops.sh all --url http://localhost:8000
```

---

## 5. Uzaktan Yönetim ve Dağıtım (SSH / rsync / Apache-Nginx)

```bash
# 1. Yerelde derle
npm run build

# 2. .env ve node_modules hariç tutarak uzak sunucuya güvenli senkronizasyon
rsync -avz --delete \
  --exclude '.env' \
  --exclude '.env.*' \
  --exclude 'node_modules' \
  --exclude '.git' \
  ./ kullanici@sunucu-ip:/var/www/vexa/

# 3. Uzaktan sağlık ve güvenlik doğrulaması
./scripts/kali_vexa_ops.sh health --url https://alan-adiniz.com
./scripts/kali_vexa_ops.sh security-check --url https://alan-adiniz.com
./scripts/kali_vexa_ops.sh bench-router --url https://alan-adiniz.com
```
