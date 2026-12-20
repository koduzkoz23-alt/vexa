<?php

declare(strict_types=1);

/**
 * Vexa 3-Tier Cloud Model Router (DeepSeek & OpenAI / ChatGPT)
 *
 * Tek dosya PHP yönlendiricisi:
 * - fast     : deepseek-flash   -> yedek gpt-6-luna
 * - balanced : deepseek-v4-pro  -> yedek gpt-6.2-sol
 * - deep     : gpt-6.3-astra    -> yedek deepseek-v4-pro
 *
 * Güvenlik:
 * - API anahtarları yalnızca sunucu ortam değişkenlerinden (getenv) okunur.
 * - Her yanıt standart JSON zarfıyla döner: { ok, provider, model, reply, error }.
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');

/**
 * Standart JSON yanıt zarfını döndürür ve betiği sonlandırır.
 */
function respondJson(
    int $statusCode,
    bool $ok,
    ?string $provider,
    ?string $model,
    ?string $reply,
    ?string $error
): never {
    http_response_code($statusCode);
    echo json_encode(
        [
            'ok' => $ok,
            'provider' => $provider,
            'model' => $model,
            'reply' => $reply,
            'error' => $error,
        ],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );
    exit;
}

/**
 * Sunucu ortam değişkenini güvenli biçimde okur (kod içine gömülü anahtar yoktur).
 */
function readEnvVar(string $name): string
{
    $value = getenv($name);
    if ($value !== false && trim($value) !== '') {
        return trim($value);
    }

    if (isset($_ENV[$name]) && is_string($_ENV[$name]) && trim($_ENV[$name]) !== '') {
        return trim($_ENV[$name]);
    }

    if (isset($_SERVER[$name]) && is_string($_SERVER[$name]) && trim($_SERVER[$name]) !== '') {
        return trim($_SERVER[$name]);
    }

    return '';
}

/**
 * Endpoint URL'sinin yalnızca HTTPS şeması kullandığını doğrular.
 */
function resolveSecureEndpoint(string $envName, string $defaultUrl): string
{
    $candidate = readEnvVar($envName);
    if ($candidate === '') {
        return $defaultUrl;
    }

    $parts = parse_url($candidate);
    if (
        !is_array($parts) ||
        !isset($parts['scheme'], $parts['host']) ||
        strtolower($parts['scheme']) !== 'https'
    ) {
        return $defaultUrl;
    }

    return rtrim($candidate, '/');
}

/**
 * Hata metnini Firestore system_logs ile uyumlu, anahtar sızdırmayan kısa formata indirger.
 */
function sanitizeErrorText(string $raw): string
{
    $cleaned = preg_replace('/(sk-[a-zA-Z0-9_-]{8,}|Bearer\s+[a-zA-Z0-9._-]+)/i', '[REDACTED]', $raw);
    $normalized = trim(preg_replace('/\s+/', ' ', $cleaned ?? $raw) ?? '');
    if (function_exists('mb_substr')) {
        return mb_substr($normalized, 0, 500, 'UTF-8');
    }
    return substr($normalized, 0, 500);
}

/**
 * Sağlayıcı yapılandırmasını döndürür.
 *
 * @return array{apiKey: string, endpoint: string}
 */
function getProviderConfig(string $provider): array
{
    if ($provider === 'deepseek') {
        $base = resolveSecureEndpoint('DEEPSEEK_BASE_URL', 'https://api.deepseek.com/v1');
        return [
            'apiKey' => readEnvVar('DEEPSEEK_API_KEY'),
            'endpoint' => $base . '/chat/completions',
        ];
    }

    $base = resolveSecureEndpoint('OPENAI_BASE_URL', 'https://api.openai.com/v1');
    return [
        'apiKey' => readEnvVar('OPENAI_API_KEY'),
        'endpoint' => $base . '/chat/completions',
    ];
}

/**
 * DeepSeek ve OpenAI Cloud API'lerini OpenAI uyumlu /chat/completions formatıyla
 * tek bir cURL fonksiyonu üzerinden çağırır.
 *
 * @param array<int, array{role: string, content: string}> $messages
 * @return array{ok: bool, reply: ?string, error: ?string}
 */
function callOpenAICompatibleChat(
    string $provider,
    string $model,
    array $messages,
    int $timeoutSeconds,
    float $temperature
): array {
    if (!function_exists('curl_init')) {
        return [
            'ok' => false,
            'reply' => null,
            'error' => sprintf('%s/%s: Sunucuda PHP cURL eklentisi etkin değil.', $provider, $model),
        ];
    }

    $config = getProviderConfig($provider);
    if ($config['apiKey'] === '') {
        $envName = $provider === 'deepseek' ? 'DEEPSEEK_API_KEY' : 'OPENAI_API_KEY';
        return [
            'ok' => false,
            'reply' => null,
            'error' => sprintf('%s/%s: %s ortam değişkeni tanımlı değil.', $provider, $model, $envName),
        ];
    }

    $payload = json_encode(
        [
            'model' => $model,
            'messages' => $messages,
            'temperature' => $temperature,
            'stream' => false,
        ],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );

    if ($payload === false) {
        return [
            'ok' => false,
            'reply' => null,
            'error' => sprintf('%s/%s: İstek JSON formatına dönüştürülemedi.', $provider, $model),
        ];
    }

    $ch = curl_init($config['endpoint']);
    if ($ch === false) {
        return [
            'ok' => false,
            'reply' => null,
            'error' => sprintf('%s/%s: cURL oturumu başlatılamadı.', $provider, $model),
        ];
    }

    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => $timeoutSeconds,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
            'Authorization: Bearer ' . $config['apiKey'],
        ],
        CURLOPT_POSTFIELDS => $payload,
    ]);

    $rawResponse = curl_exec($ch);
    $curlErrno = curl_errno($ch);
    $curlError = curl_error($ch);
    $httpStatus = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($rawResponse === false || $curlErrno !== 0) {
        $reason = $curlErrno === CURLE_OPERATION_TIMEDOUT
            ? sprintf('Zaman aşımı (%ds)', $timeoutSeconds)
            : sanitizeErrorText($curlError !== '' ? $curlError : 'Ağ bağlantı hatası');

        return [
            'ok' => false,
            'reply' => null,
            'error' => sprintf('%s/%s: cURL#%d - %s', $provider, $model, $curlErrno, $reason),
        ];
    }

    $decoded = json_decode((string) $rawResponse, true);
    if (!is_array($decoded)) {
        return [
            'ok' => false,
            'reply' => null,
            'error' => sprintf('%s/%s: HTTP %d geçersiz JSON yanıtı.', $provider, $model, $httpStatus),
        ];
    }

    if ($httpStatus < 200 || $httpStatus >= 300) {
        $apiError = '';
        if (isset($decoded['error']['message']) && is_string($decoded['error']['message'])) {
            $apiError = $decoded['error']['message'];
        } elseif (isset($decoded['message']) && is_string($decoded['message'])) {
            $apiError = $decoded['message'];
        } else {
            $apiError = 'API hatası';
        }

        return [
            'ok' => false,
            'reply' => null,
            'error' => sprintf(
                '%s/%s: HTTP %d - %s',
                $provider,
                $model,
                $httpStatus,
                sanitizeErrorText($apiError)
            ),
        ];
    }

    $reply = $decoded['choices'][0]['message']['content'] ?? null;
    if (!is_string($reply) || trim($reply) === '') {
        return [
            'ok' => false,
            'reply' => null,
            'error' => sprintf('%s/%s: Yanıt gövdesinde geçerli içerik bulunamadı.', $provider, $model),
        ];
    }

    return [
        'ok' => true,
        'reply' => trim($reply),
        'error' => null,
    ];
}

// Yalnızca POST isteklerini kabul et
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'POST') {
    respondJson(
        405,
        false,
        null,
        null,
        null,
        '[model_router] Yalnızca POST yöntemi desteklenir.'
    );
}

$rawBody = file_get_contents('php://input');
if ($rawBody === false || trim($rawBody) === '') {
    respondJson(
        400,
        false,
        null,
        null,
        null,
        '[model_router] İstek gövdesi boş olamaz.'
    );
}

$input = json_decode($rawBody, true);
if (!is_array($input)) {
    respondJson(
        400,
        false,
        null,
        null,
        null,
        '[model_router] Geçersiz JSON gövdesi.'
    );
}

$mode = isset($input['mode']) && is_string($input['mode']) && trim($input['mode']) !== ''
    ? strtolower(trim($input['mode']))
    : 'balanced';

$prompt = isset($input['prompt']) && is_string($input['prompt'])
    ? trim($input['prompt'])
    : '';

if ($prompt === '') {
    respondJson(
        400,
        false,
        null,
        null,
        null,
        '[model_router] prompt alanı boş olamaz.'
    );
}

if (function_exists('mb_strlen') && mb_strlen($prompt, 'UTF-8') > 32000) {
    $prompt = mb_substr($prompt, 0, 32000, 'UTF-8');
} elseif (strlen($prompt) > 32000) {
    $prompt = substr($prompt, 0, 32000);
}

/**
 * 3 Katmanlı Yönlendirme Matrisi
 */
$routingTable = [
    'fast' => [
        'timeout' => 25,
        'temperature' => 0.4,
        'system' => 'Sen Vexa hızlı asistanısın. Kısa, net ve doğrudan uygulanabilir yanıtlar ver.',
        'primary' => ['provider' => 'deepseek', 'model' => 'deepseek-flash'],
        'fallback' => ['provider' => 'openai', 'model' => 'gpt-6-luna'],
    ],
    'balanced' => [
        'timeout' => 45,
        'temperature' => 0.3,
        'system' => 'Sen Vexa mühendislik ve kariyer asistanısın. Temiz kod, Artifact, ATS analizi ve mülakat değerlendirmelerinde yapılandırılmış yanıt üret.',
        'primary' => ['provider' => 'deepseek', 'model' => 'deepseek-v4-pro'],
        'fallback' => ['provider' => 'openai', 'model' => 'gpt-6.2-sol'],
    ],
    'deep' => [
        'timeout' => 75,
        'temperature' => 0.2,
        'system' => 'Sen Vexa derin akıl yürütme motorusun. Karmaşık mimari, hata ayıklama ve stratejik analizlerde adım adım ve eksiksiz çözüm üret.',
        'primary' => ['provider' => 'openai', 'model' => 'gpt-6.3-astra'],
        'fallback' => ['provider' => 'deepseek', 'model' => 'deepseek-v4-pro'],
    ],
];

if (!isset($routingTable[$mode])) {
    respondJson(
        400,
        false,
        null,
        null,
        null,
        sprintf('[model_router] Geçersiz mode değeri: %s. İzin verilenler: fast, balanced, deep.', sanitizeErrorText($mode))
    );
}

$route = $routingTable[$mode];
$messages = [
    ['role' => 'system', 'content' => $route['system']],
    ['role' => 'user', 'content' => $prompt],
];

// 1. Birincil Sağlayıcı / Model Denemesi
$primaryTarget = $route['primary'];
$primaryResult = callOpenAICompatibleChat(
    $primaryTarget['provider'],
    $primaryTarget['model'],
    $messages,
    $route['timeout'],
    $route['temperature']
);

if ($primaryResult['ok'] && $primaryResult['reply'] !== null) {
    respondJson(
        200,
        true,
        $primaryTarget['provider'],
        $primaryTarget['model'],
        $primaryResult['reply'],
        null
    );
}

// 2. Birincil Hata/Zaman Aşımında Otomatik Yedek Sağlayıcıya Geçiş
$fallbackTarget = $route['fallback'];
$fallbackResult = callOpenAICompatibleChat(
    $fallbackTarget['provider'],
    $fallbackTarget['model'],
    $messages,
    $route['timeout'],
    $route['temperature']
);

if ($fallbackResult['ok'] && $fallbackResult['reply'] !== null) {
    respondJson(
        200,
        true,
        $fallbackTarget['provider'],
        $fallbackTarget['model'],
        $fallbackResult['reply'],
        null
    );
}

// Her iki sağlayıcı da başarısız olursa Firestore system_logs ile uyumlu net hata mesajı döndür
$combinedError = sprintf(
    '[model_router][mode=%s] Primary(%s) | Fallback(%s)',
    $mode,
    $primaryResult['error'] ?? 'Bilinmeyen hata',
    $fallbackResult['error'] ?? 'Bilinmeyen hata'
);

respondJson(
    502,
    false,
    null,
    null,
    null,
    sanitizeErrorText($combinedError)
);
