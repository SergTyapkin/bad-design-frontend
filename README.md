# ПрокрастоТрекер

Приложение на Vue и Vite. Записи хранятся в браузере.

## Разработка

Нужен Node.js 24.

```sh
npm ci
npm run dev -- --host 0.0.0.0
```

## Запуск через Docker Compose

```sh
docker compose up -d --build
```

Сайт доступен на порту 8080. Чтобы выбрать другой порт, задайте переменную окружения `PORT` перед запуском. Например, в PowerShell:

```powershell
$env:PORT=3000
docker compose up -d --build
```

Остановка: `docker compose down`. Для просмотра журналов: `docker compose logs -f`.

Образ собирает production-версию приложения и раздаёт её через Nginx. Данные записей остаются в localStorage каждого браузера.
