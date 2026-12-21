# Changelog

## 1.1.1

- Added the node icon (`nodes/TelegramPlus/telegram.svg`), so the editor shows the Telegram glyph instead of a placeholder.

## 1.1.0

- Added the dedicated **Telegram Plus API** credential (`telegramPlusApi`): token, base URL and an optional **proxy**.
- The proxy from the credential is passed to the request and overrides the global `HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY` variables.
- The node no longer depends on the built-in `telegramApi` credential.

## 1.0.0

- First release: `sendMessage`, `editMessageText`, `deleteMessage`, `answerCallbackQuery`.
- Dynamic inline keyboard as JSON (any number of buttons).
- Request timeout (`Options → Timeout (ms)`, 15 000 by default).
- Requests go through `helpers.httpRequest`, so the global proxy settings apply.
- No runtime dependencies (does not require `n8n-workflow`).
