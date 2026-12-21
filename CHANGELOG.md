# Changelog

## 1.1.0

- Добавлен собственный креденшл **Telegram Plus API** (`telegramPlusApi`): токен, base URL и **прокси**.
- Прокси из креденшла передаётся в запрос и перекрывает глобальные `HTTP_PROXY`/`HTTPS_PROXY`/`ALL_PROXY`.
- Нода больше не зависит от встроенного `telegramApi`.

## 1.0.0

- Первый выпуск: операции `sendMessage`, `editMessageText`, `deleteMessage`, `answerCallbackQuery`.
- Динамическая инлайн-клавиатура (JSON, любое число кнопок).
- Таймаут запроса (`Options → Timeout (ms)`, по умолчанию 15 000).
- Запросы через `helpers.httpRequest` (учитывают глобальный прокси, в отличие от встроенной ноды Telegram).
- Без рантайм-зависимостей: не требует `n8n-workflow`.
