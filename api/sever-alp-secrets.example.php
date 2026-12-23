<?php
// Скопируйте этот файл на сервер уровнем ВЫШЕ веб-корня,
// например в /var/www/sever-alp-secrets.php (не в public_html!).
// Права: chmod 600, владелец — пользователь PHP-FPM (обычно www-data).
//
// Этот файл НЕ должен попадать в git и в папку, которую раздаёт nginx.

return [
    'TELEGRAM_BOT_TOKEN' => 'ВСТАВЬТЕ_НОВЫЙ_ТОКЕН_ПОСЛЕ_REVOKE',
    'TELEGRAM_CHAT_ID' => '9028343022',
    // Необязательно: домен сайта для проверки Origin/Referer
    'LEAD_ALLOWED_ORIGIN' => 'https://sever-alp.ru',
];
