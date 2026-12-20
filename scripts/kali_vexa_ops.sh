#!/usr/bin/env bash
set -euo pipefail

# Vexa AI — Kali Linux Terminal Uzaktan Yönetim ve API/Performans Test Aracı
# Kullanım:
#   chmod +x scripts/kali_vexa_ops.sh
#   ./scripts/kali_vexa_ops.sh [komut] [--url http://localhost:8000]

BASE_URL="${VEXA_BASE_URL:-http://localhost:8000}"
COMMAND="${1:-all}"
if [[ $# -ge 1 && "${1:-}" != --* ]]; then
  shift
fi

while [[ $# -gt 0 ]]; do
  case "$1" in
    --url)
      if [[ $# -lt 2 ]]; then
        echo "Hata: --url parametresi bir adres gerektirir." >&2
        exit 1
      fi
      BASE_URL="${2%/}"
      shift 2
      ;;
    -h|--help)
      COMMAND="help"
      shift
      ;;
    *)
      echo "Bilinmeyen seçenek: $1" >&2
      exit 1
      ;;
  esac
done

BASE_URL="${BASE_URL%/}"

print_help() {
  cat <<'EOF'
Vexa AI — Kali Linux Terminal Yönetim & Test Betiği

Kullanım:
  ./scripts/kali_vexa_ops.sh <komut> [--url <HEDEF_URL>]

Komutlar:
  health          /api/health veya /health.php sağlık ve gecikme kontrolü
  security-check  .env, .htaccess ve gizli dosyaların 403 ile engelli olduğunu doğrula
  bench-router    model_router.php (fast / balanced / deep) yanıt sürelerini ölç
  serve-php       Güvenli router.php ile yerel PHP sunucusunu (localhost:8000) başlat
  all             health + security-check + bench-router testlerini sırayla çalıştır (varsayılan)

Örnekler:
  ./scripts/kali_vexa_ops.sh all --url http://localhost:8000
  ./scripts/kali_vexa_ops.sh health --url https://sunucu-adresiniz.com
  ./scripts/kali_vexa_ops.sh bench-router --url http://127.0.0.1:8000
EOF
}

require_curl() {
  if ! command -v curl >/dev/null 2>&1; then
    echo "Hata: curl kurulu değil. Kurmak için: sudo apt update && sudo apt install -y curl" >&2
    exit 1
  fi
}

run_health() {
  require_curl
  echo "=== [1/3] Sağlık & Gecikme Kontrolü ($BASE_URL) ==="
  for endpoint in "/health.php" "/api/health"; do
    local target="${BASE_URL}${endpoint}"
    echo "-> GET $target"
    local code
    code=$(curl -sS -o /tmp/vexa_health_out.json -w '%{http_code}' "$target" || echo "000")
    local timing
    timing=$(curl -sS -o /dev/null -w 'HTTP=%{http_code} DNS=%{time_namelookup}s Connect=%{time_connect}s TTFB=%{time_starttransfer}s Total=%{time_total}s\n' "$target" || true)
    echo "   Metrik: $timing"
    if [[ "$code" == "200" ]]; then
      head -c 900 /tmp/vexa_health_out.json
      echo ""
    fi
  done
  rm -f /tmp/vexa_health_out.json
}

run_security_check() {
  require_curl
  echo "=== [2/3] .env ve Gizli Dosya Erişim Engeli Doğrulaması ==="
  local failed=0
  for path in "/.env" "/.env.example" "/.htaccess" "/firestore.rules" "/package.json"; do
    local code
    code=$(curl -sS -o /dev/null -w '%{http_code}' "${BASE_URL}${path}" || echo "000")
    if [[ "$code" == "403" || "$code" == "404" ]]; then
      echo "   [OK] ${path} -> HTTP ${code} (engelli)"
    else
      echo "   [UYARI] ${path} -> HTTP ${code} döndü (403/404 bekleniyordu!)"
      failed=1
    fi
  done
  if [[ "$failed" -ne 0 ]]; then
    echo "Uyarı: Bazı korunan dosyalar 403/404 dışında yanıt verdi. Sunucu kuralını kontrol edin." >&2
    return 1
  fi
}

run_bench_router() {
  require_curl
  echo "=== [3/3] model_router.php Katman Performans Testi (fast / balanced / deep) ==="
  for mode in "fast" "balanced" "deep"; do
    local payload="{\"mode\":\"${mode}\",\"prompt\":\"Merhaba, 1 cümle ile durum kontrolü yanıtı ver.\"}"
    echo "-> POST ${BASE_URL}/model_router.php (mode=${mode})"
    curl -sS -X POST "${BASE_URL}/model_router.php" \
      -H "Content-Type: application/json" \
      -H "Accept: application/json" \
      -d "$payload" \
      -w '\n   [Ölçüm] HTTP=%{http_code} | TTFB=%{time_starttransfer}s | Toplam=%{time_total}s | Boyut=%{size_download}B\n'
    echo ""
  done
}

run_serve_php() {
  if ! command -v php >/dev/null 2>&1; then
    echo "Hata: PHP CLI kurulu değil. Kali Linux üzerinde kurmak için: sudo apt update && sudo apt install -y php php-curl php-mbstring" >&2
    exit 1
  fi
  if [[ -f ".env" ]]; then
    set -a
    # shellcheck disable=SC1091
    source ".env"
    set +a
  fi
  echo "Vexa yerel PHP sunucusu http://localhost:8000 adresinde güvenli router.php ile başlatılıyor..."
  exec php -S localhost:8000 router.php
}

case "$COMMAND" in
  help)
    print_help
    ;;
  health)
    run_health
    ;;
  security-check)
    run_security_check
    ;;
  bench-router)
    run_bench_router
    ;;
  serve-php)
    run_serve_php
    ;;
  all)
    run_health
    run_security_check
    run_bench_router
    ;;
  *)
    echo "Bilinmeyen komut: $COMMAND" >&2
    print_help
    exit 1
    ;;
esac
