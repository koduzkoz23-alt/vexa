<?php

declare(strict_types=1);

/**
 * Vexa AI — Sağlık ve Gecikme Kontrol Ucu (health.php)
 *
 * Sunucu durumunu, PHP sürümünü, gerekli ortam değişkenlerinin tanımlı/eksik durumunu
 * (hiçbir anahtar değerini sızdırmadan) ve temel yanıt süresini JSON olarak döndürür.
 */

$requestStartNs = hrtime(true);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method !== 'GET' && $method !== 'HEAD') {
    http_response_code(405);
    echo json_encode(
        [
            'ok' => false,
            'error' => '[health] Yalnızca GET veya HEAD yöntemleri desteklenir.',
        ],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );
    exit;
}

/**
 * .env dosyasından yalnızca tanımlı anahtar adlarını okur; hiçbir değer bellekte tutulmaz veya döndürülmez.
 *
 * @return array<string, bool>
 */
function readDotEnvPresenceMap(string $envFilePath): array
{
    $presence = [];
    if (!is_file($envFilePath) || !is_readable($envFilePath)) {
        return $presence;
    }

    $lines = file($envFilePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return $presence;
    }

    foreach ($lines as $rawLine) {
        $line = trim($rawLine);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }
        if (str_starts_with($line, 'export ')) {
            $line = trim(substr($line, 7));
        }

        $eqPos = strpos($line, '=');
        if ($eqPos === false) {
            continue;
        }

        $key = trim(substr($line, 0, $eqPos));
        $val = trim(substr($line, $eqPos + 1));
        $val = trim($val, "\"'");

        if ($key === '' || !preg_match('/^[A-Z0-9_]+$/', $key)) {
            continue;
        }

        // Yer tutucu (ör. MY_GEMINI_API_KEY) veya boş değerleri tanımlı sayma
        $isPlaceholder = $val === '' || str_starts_with($val, 'MY_');
        $presence[$key] = !$isPlaceholder;
    }

    return $presence;
}

/**
 * Ortam değişkeninin değerini açığa çıkarmadan tanımlı olup olmadığını kontrol eder.
 *
 * @param array<string, bool> $dotEnvMap
 */
function isEnvDefined(string $name, array $dotEnvMap): bool
{
    $processVal = getenv($name);
    if ($processVal !== false && trim($processVal) !== '' && !str_starts_with(trim($processVal), 'MY_')) {
        return true;
    }

    if (
        isset($_ENV[$name]) &&
        is_string($_ENV[$name]) &&
        trim($_ENV[$name]) !== '' &&
        !str_starts_with(trim($_ENV[$name]), 'MY_')
    ) {
        return true;
    }

    if (
        isset($_SERVER[$name]) &&
        is_string($_SERVER[$name]) &&
        trim($_SERVER[$name]) !== '' &&
        !str_starts_with(trim($_SERVER[$name]), 'MY_')
    ) {
        return true;
    }

    return ($dotEnvMap[$name] ?? false) === true;
}

$dotEnvPath = __DIR__ . DIRECTORY_SEPARATOR . '.env';
$dotEnvMap = readDotEnvPresenceMap($dotEnvPath);

$trackedEnvVars = [
    'GEMINI_API_KEY',
    'DEEPSEEK_API_KEY',
    'OPENAI_API_KEY',
    'APP_URL',
    'VITE_GOOGLE_MAPS_API_KEY',
];

$envStatus = [];
foreach ($trackedEnvVars as $varName) {
    $defined = isEnvDefined($varName, $dotEnvMap);
    $envStatus[$varName] = [
        'defined' => $defined,
        'status' => $defined ? 'defined' : 'missing',
    ];
}

$extensions = [
    'curl' => extension_loaded('curl'),
    'json' => extension_loaded('json'),
    'mbstring' => extension_loaded('mbstring'),
    'openssl' => extension_loaded('openssl'),
];

$routerReady = $extensions['curl'] && $extensions['json'];
$latencyMs = round((hrtime(true) - $requestStartNs) / 1_000_000, 3);

http_response_code(200);
if ($method === 'HEAD') {
    exit;
}

echo json_encode(
    [
        'ok' => true,
        'service' => 'vexa-ai',
        'status' => $routerReady ? 'healthy' : 'degraded',
        'timestamp' => gmdate('c'),
        'runtime' => [
            'engine' => 'php',
            'phpVersion' => PHP_VERSION,
            'sapi' => PHP_SAPI,
            'extensions' => $extensions,
        ],
        'env' => $envStatus,
        'checks' => [
            'dotEnvFilePresent' => is_file($dotEnvPath),
            'modelRouterPhpPresent' => is_file(__DIR__ . DIRECTORY_SEPARATOR . 'model_router.php'),
            'htaccessPresent' => is_file(__DIR__ . DIRECTORY_SEPARATOR . '.htaccess'),
        ],
        'latencyMs' => $latencyMs,
    ],
    JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT
);
