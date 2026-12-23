<?php
/**
 * Приём заявок с сайта Север-Альп и отправка в Telegram.
 *
 * Безопасность:
 *  - токен бота и chat_id читаются только из окружения или файла вне веб-корня;
 *  - принимается исключительно POST с JSON и ограничением размера тела;
 *  - проверяются обязательные поля, длина строк и формат телефона;
 *  - простая защита от спама: скрытая ловушка + минимальное время заполнения + лимит по IP;
 *  - в ответ не попадают внутренние ошибки и секреты.
 *
 * Переменные окружения (или ключи в конфиг-файле):
 *  TELEGRAM_BOT_TOKEN  — токен бота из @BotFather
 *  TELEGRAM_CHAT_ID    — id получателя заявок
 *  LEAD_ALLOWED_ORIGIN — необязательно, домен сайта для проверки Origin
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

const MAX_BODY_BYTES = 12 * 1024;
const MIN_FILL_SECONDS = 2;      // быстрее человек форму не заполнит
const RATE_LIMIT_PER_HOUR = 6;   // заявок с одного IP в час

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Ищет секрет: сначала окружение, затем файл вне веб-корня.
 * Файл — запасной вариант для хостингов, где окружение задать неудобно.
 */
function config_value(string $key): string
{
    $fromEnv = getenv($key);
    if (is_string($fromEnv) && $fromEnv !== '') {
        return $fromEnv;
    }

    $file = __DIR__ . '/../../sever-alp-secrets.php'; // уровнем выше public_html
    if (is_file($file)) {
        $config = include $file;
        if (is_array($config) && isset($config[$key]) && is_string($config[$key]) && $config[$key] !== '') {
            return $config[$key];
        }
    }

    return '';
}

function client_ip(): string
{
    return $_SERVER['REMOTE_ADDR'] ?? 'unknown';
}

/** Примитивный лимит по IP через файлы во временной папке. */
function rate_limited(string $ip): bool
{
    $dir = sys_get_temp_dir() . '/sever-alp-leads';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    if (!is_dir($dir) || !is_writable($dir)) {
        return false; // не блокируем заявки, если нет доступа к файлам
    }

    $file = $dir . '/' . hash('sha256', $ip) . '.json';
    $now = time();
    $stamps = [];

    if (is_file($file)) {
        $raw = @file_get_contents($file);
        $data = $raw ? json_decode($raw, true) : null;
        if (is_array($data)) {
            $stamps = array_filter(
                array_map('intval', $data),
                static fn (int $ts): bool => $ts > $now - 3600
            );
        }
    }

    if (count($stamps) >= RATE_LIMIT_PER_HOUR) {
        return true;
    }

    $stamps[] = $now;
    @file_put_contents($file, json_encode(array_values($stamps)), LOCK_EX);
    return false;
}

function clean(string $value, int $max = 300): string
{
    $value = trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value) ?? '');
    if (function_exists('mb_substr')) {
        return mb_substr($value, 0, $max);
    }
    return substr($value, 0, $max);
}

// --- 1. Только POST -----------------------------------------------------------
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'error' => 'method_not_allowed']);
}

// --- 2. Ограничение размера тела ---------------------------------------------
$contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($contentLength > MAX_BODY_BYTES) {
    respond(413, ['ok' => false, 'error' => 'too_large']);
}

$raw = file_get_contents('php://input');
if ($raw === false || $raw === '') {
    respond(400, ['ok' => false, 'error' => 'empty_body']);
}
if (strlen($raw) > MAX_BODY_BYTES) {
    respond(413, ['ok' => false, 'error' => 'too_large']);
}

$data = json_decode($raw, true);
if (!is_array($data)) {
    respond(400, ['ok' => false, 'error' => 'invalid_json']);
}

// --- 3. Проверка Origin (если задан) -----------------------------------------
$allowedOrigin = config_value('LEAD_ALLOWED_ORIGIN');
if ($allowedOrigin !== '') {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    $originOk = $origin === $allowedOrigin;
    $refererOk = $referer !== '' && str_starts_with($referer, $allowedOrigin);
    if (!$originOk && !$refererOk) {
        respond(403, ['ok' => false, 'error' => 'forbidden_origin']);
    }
}

// --- 4. Антиспам --------------------------------------------------------------
if (!empty($data['website'])) {           // поле-ловушка должно остаться пустым
    respond(200, ['ok' => true]);         // боту отвечаем как обычно
}

$elapsed = isset($data['elapsed']) ? (int) $data['elapsed'] : 0;
if ($elapsed > 0 && $elapsed < MIN_FILL_SECONDS) {
    respond(200, ['ok' => true]);
}

if (rate_limited(client_ip())) {
    respond(429, ['ok' => false, 'error' => 'rate_limited']);
}

// --- 5. Валидация полей -------------------------------------------------------
$name = clean((string) ($data['name'] ?? ''), 120);
$phone = clean((string) ($data['phone'] ?? ''), 40);
$company = clean((string) ($data['company'] ?? ''), 160);
$address = clean((string) ($data['address'] ?? ''), 240);
$service = clean((string) ($data['service'] ?? ''), 120);
$message = clean((string) ($data['message'] ?? ''), 1500);

if ($name === '' || $phone === '') {
    respond(422, ['ok' => false, 'error' => 'required_fields']);
}

$phoneDigits = preg_replace('/\D+/', '', $phone) ?? '';
if (strlen($phoneDigits) < 10) {
    respond(422, ['ok' => false, 'error' => 'invalid_phone']);
}

// --- 6. Отправка в Telegram ---------------------------------------------------
$token = config_value('TELEGRAM_BOT_TOKEN');
$chatId = config_value('TELEGRAM_CHAT_ID');

if ($token === '' || $chatId === '') {
    error_log('Lead form: TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID не заданы');
    respond(500, ['ok' => false, 'error' => 'not_configured']);
}

$lines = [
    '🔔 Новая заявка с сайта Север-Альп',
    '',
    '👤 Имя: ' . $name,
    '📞 Телефон: ' . $phone,
    '🏢 Организация: ' . ($company !== '' ? $company : 'не указана'),
    '📍 Адрес: ' . ($address !== '' ? $address : 'не указан'),
    '🔧 Работы: ' . ($service !== '' ? $service : 'не выбраны'),
];

if ($message !== '') {
    $lines[] = '';
    $lines[] = '💬 Задача: ' . $message;
}

$lines[] = '';
$lines[] = '🕐 ' . date('d.m.Y H:i');
$lines[] = '🌐 ' . ($_SERVER['HTTP_HOST'] ?? 'сайт');

$payload = [
    'chat_id' => $chatId,
    'text' => implode("\n", $lines),
    'disable_web_page_preview' => true,
];

$ch = curl_init('https://api.telegram.org/bot' . $token . '/sendMessage');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => http_build_query($payload),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 12,
    CURLOPT_CONNECTTIMEOUT => 6,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_SSL_VERIFYHOST => 2,
]);

$answer = curl_exec($ch);
$curlError = curl_error($ch);
$httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($answer === false || $curlError !== '') {
    error_log('Lead form: Telegram transport error: ' . $curlError);
    respond(502, ['ok' => false, 'error' => 'delivery_failed']);
}

$telegram = json_decode((string) $answer, true);
if ($httpCode !== 200 || !is_array($telegram) || ($telegram['ok'] ?? false) !== true) {
    error_log('Lead form: Telegram rejected message, HTTP ' . $httpCode);
    respond(502, ['ok' => false, 'error' => 'delivery_failed']);
}

respond(200, ['ok' => true]);
