<?php

declare(strict_types=1);

/**
 * Vexa AI — Yerel PHP Geliştirme ve Güvenli Yönlendirici (router.php)
 *
 * PHP'nin yerleşik sunucusu (`php -S localhost:8000 router.php`) .htaccess kurallarını
 * okumadığı için bu yönlendirici .env, dotfile ve hassas yapılandırma dosyalarına
 * doğrudan tarayıcı erişimini 403 ile engeller; health.php, model_router.php ve
 * /api/health uçlarını çalıştırır.
 */

$rawUri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
$requestPath = parse_url($rawUri, PHP_URL_PATH);
if (!is_string($requestPath) || $requestPath === '') {
    $requestPath = '/';
}
$requestPath = rawurldecode($requestPath);

// Null byte veya üst dizin kaçış denemelerini reddet
if (str_contains($requestPath, "\0") || str_contains($requestPath, '..')) {
    http_response_code(400);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Geçersiz istek yolu.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$trimmedPath = ltrim($requestPath, '/');
$segments = $trimmedPath === '' ? [] : explode('/', $trimmedPath);

// Tüm dotfile'ları (.env, .env.local, .htaccess, .git vb.) ve hassas dosyaları engelle
$blockedRootFiles = [
    'package.json',
    'package-lock.json',
    'bun.lock',
    'composer.json',
    'composer.lock',
    'firestore.rules',
    'firestore.rules.test.ts',
    'firebase-applet-config.json',
    'firebase-blueprint.json',
    'security_spec.md',
    'server.ts',
    'tsconfig.json',
    'vite.config.ts',
    'eslint.config.js',
    'metadata.json',
    'router.php',
];

$blockedDirectories = ['server', 'scripts', 'node_modules', '.git', '.aistudio'];

$isBlocked = false;
foreach ($segments as $segment) {
    if ($segment !== '' && str_starts_with($segment, '.')) {
        $isBlocked = true;
        break;
    }
}

if (
    !$isBlocked &&
    count($segments) > 0 &&
    in_array($segments[0], $blockedDirectories, true)
) {
    $isBlocked = true;
}

if (
    !$isBlocked &&
    count($segments) === 1 &&
    in_array($segments[0], $blockedRootFiles, true)
) {
    $isBlocked = true;
}

if (
    !$isBlocked &&
    preg_match('/\.(env|log|sql|bak|sh|ts|tsx|md)$/i', $trimmedPath) === 1
) {
    $isBlocked = true;
}

if ($isBlocked) {
    http_response_code(403);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode(
        ['ok' => false, 'error' => 'Bu kaynağa doğrudan erişim yasaktır.'],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );
    exit;
}

// Sağlık ve Model Yönlendirici Uçları
if ($requestPath === '/api/health' || $requestPath === '/health.php') {
    require __DIR__ . DIRECTORY_SEPARATOR . 'health.php';
    exit;
}

if ($requestPath === '/model_router.php') {
    require __DIR__ . DIRECTORY_SEPARATOR . 'model_router.php';
    exit;
}

// Statik dosyalar (önce dist/ ardından public/ ve kök)
$candidateBases = [
    __DIR__ . DIRECTORY_SEPARATOR . 'dist',
    __DIR__ . DIRECTORY_SEPARATOR . 'public',
    __DIR__,
];

if ($trimmedPath !== '') {
    foreach ($candidateBases as $baseDir) {
        $realBase = realpath($baseDir);
        if ($realBase === false) {
            continue;
        }
        $candidate = realpath($realBase . DIRECTORY_SEPARATOR . $trimmedPath);
        if (
            $candidate !== false &&
            str_starts_with($candidate, $realBase . DIRECTORY_SEPARATOR) &&
            is_file($candidate)
        ) {
            $ext = strtolower(pathinfo($candidate, PATHINFO_EXTENSION));
            if ($ext === 'php') {
                http_response_code(403);
                echo 'Forbidden';
                exit;
            }
            $mimeTypes = [
                'html' => 'text/html; charset=utf-8',
                'js' => 'application/javascript; charset=utf-8',
                'mjs' => 'application/javascript; charset=utf-8',
                'css' => 'text/css; charset=utf-8',
                'json' => 'application/json; charset=utf-8',
                'webmanifest' => 'application/manifest+json; charset=utf-8',
                'png' => 'image/png',
                'jpg' => 'image/jpeg',
                'jpeg' => 'image/jpeg',
                'svg' => 'image/svg+xml',
                'webp' => 'image/webp',
                'ico' => 'image/x-icon',
                'woff2' => 'font/woff2',
            ];
            if (isset($mimeTypes[$ext])) {
                header('Content-Type: ' . $mimeTypes[$ext]);
            }
            readfile($candidate);
            exit;
        }
    }
}

// SPA Fallback (dist/index.html varsa derlenmiş sürümü, yoksa kök index.html'i sun)
$distIndex = __DIR__ . DIRECTORY_SEPARATOR . 'dist' . DIRECTORY_SEPARATOR . 'index.html';
$rootIndex = __DIR__ . DIRECTORY_SEPARATOR . 'index.html';
$entryHtml = is_file($distIndex) ? $distIndex : $rootIndex;

if (is_file($entryHtml)) {
    header('Content-Type: text/html; charset=utf-8');
    readfile($entryHtml);
    exit;
}

http_response_code(404);
header('Content-Type: application/json; charset=utf-8');
echo json_encode(['ok' => false, 'error' => 'İstenen kaynak bulunamadı.'], JSON_UNESCAPED_UNICODE);
