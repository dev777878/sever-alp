# Форма заявок на VPS

Сайт статический, но для отправки заявок нужен один PHP-эндпоинт:
`POST /api/lead` → `api/lead.php` → Telegram Bot API.

## 1. Бот и chat_id

1. В Telegram откройте `@BotFather` → `/newbot` → получите токен.
2. Напишите боту любое сообщение (это нужно, чтобы он мог отвечать вам).
3. `chat_id` уже известен: `9028343022` — но проверьте его через
   `https://api.telegram.org/bot<ТОКЕН>/getUpdates` → поле `chat.id`.

**Если токен когда-либо попадал в чат, мессенджер или репозиторий — перевыпустите его:**
`@BotFather` → `/revoke` → выбрать бота. Старый токен перестанет работать сразу.

## 2. Секреты — только вне веб-корня

Вариант А (рекомендуемый): переменные окружения в пуле PHP-FPM:

```nginx
# /etc/php/8.2/fpm/pool.d/www.conf
env[TELEGRAM_BOT_TOKEN] = 123456:AA...
env[TELEGRAM_CHAT_ID] = 9028343022
env[LEAD_ALLOWED_ORIGIN] = https://sever-alp.ru
```

Вариант Б: файл `/var/www/sever-alp-secrets.php` (см. `sever-alp-secrets.example.php`),
права `600`, владелец `www-data`. `api/lead.php` ищет его на два уровня выше корня сайта.

Токен **не** должен лежать в `js/`, `api/` или где-либо внутри раздаваемой папки.

## 3. nginx

```nginx
server {
    listen 443 ssl http2;
    server_name sever-alp.ru;

    root /var/www/sever-alp;
    index index.html;

    # статика
    location / {
        try_files $uri $uri/ =404;
    }

    # заявки
    location = /api/lead {
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $document_root/api/lead.php;
        fastcgi_pass unix:/run/php/php8.2-fpm.sock;
    }

    # запрет прямого скачивания служебных файлов
    location ~* \.(example\.php|json|md)$ { return 404; }

    error_page 404 /404.html;

    # HTTPS обязателен: заявки содержат персональные данные
}
```

`api/lead.php` сам проверяет метод, размер тела, поля, частоту и Origin.
Если `LEAD_ALLOWED_ORIGIN` не задан — проверка Origin пропускается.

## 4. Проверка

```bash
curl -i -X POST https://sever-alp.ru/api/lead \
  -H 'Content-Type: application/json' \
  -d '{"name":"Тест","phone":"+7 900 000-00-00","website":"","elapsed":5}'
```

Ожидаемый ответ: `200 {"ok":true}`, сообщение в Telegram.
Поле `website` должно быть пустым, `elapsed` — больше 2 секунд.

## 5. Перед публикацией

- [ ] Токен перевыпущен после любого показа в чате
- [ ] `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID` заданы на сервере, не в git
- [ ] Сайт открывается по HTTPS
- [ ] Тестовая заявка дошла в Telegram, форма показывает «Заявка отправлена»
- [ ] `api/sever-alp-secrets.example.php` не содержит настоящих значений
