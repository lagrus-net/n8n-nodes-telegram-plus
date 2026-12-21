# n8n-nodes-telegram-plus

[![npm](https://img.shields.io/npm/v/n8n-nodes-telegram-plus.svg)](https://www.npmjs.com/package/n8n-nodes-telegram-plus)
[![license](https://img.shields.io/npm/l/n8n-nodes-telegram-plus.svg)](LICENSE)

Своя нода Telegram для n8n. Закрывает то, чего не хватает встроенной `n8n-nodes-base.telegram`:

| Проблема встроенной ноды | Что делает эта нода |
|---|---|
| Инлайн-клавиатура — статический набор полей, число кнопок фиксировано | `Inline Keyboard` — поле JSON: любое число рядов и кнопок |
| Нет таймаута запроса — зависшее соединение держит исполнение | `Options → Timeout (ms)`, по умолчанию 15 000 |
| В некоторых сборках ходит мимо глобального прокси | вызов через `helpers.httpRequest`; прокси можно задать **в креденшле** — он имеет приоритет над `HTTP_PROXY`/`HTTPS_PROXY` |
| Токен приходится держать в узле | свой креденшл **Telegram Plus API**: токен, base URL и прокси |

Нода не имеет рантайм-зависимостей (не требует `n8n-workflow`), поэтому ставится и копированием папки, и через npm.

## Установка

### n8n GUI

**Settings → Community nodes → Install** → `n8n-nodes-telegram-plus`.

### npm

```bash
npm install n8n-nodes-telegram-plus
```

### Вручную в контейнер (без сети)

```bash
docker cp n8n-nodes-telegram-plus n8n:/home/node/.n8n/nodes/n8n-nodes-telegram-plus
docker exec n8n sh -c "cd /home/node/.n8n/nodes && npm install ./n8n-nodes-telegram-plus --no-audit --no-fund"
docker restart n8n
```

После установки в панели появляется **Telegram Plus** (тип `n8n-nodes-telegram-plus.telegramPlus`) и креденшл **Telegram Plus API**.

## Креденшл «Telegram Plus API» (`telegramPlusApi`)

| Поле | Обязательное | Описание |
|---|---|---|
| **Access Token** | да | токен бота от @BotFather (`123456789:AA...`) |
| **Base URL** | нет | по умолчанию `https://api.telegram.org` |
| **Proxy** | нет | HTTP-прокси только для запросов Telegram, например `http://192.168.77.72:1081`. Перекрывает глобальные `HTTP_PROXY`/`HTTPS_PROXY` |

Отдельный тип креденшла нужен потому, что у встроенного `telegramApi` набор полей фиксирован и прокси туда не добавить. Тест-запрос у креденшла не задан: он пошёл бы мимо прокси и падал бы с ошибкой.

## Операции

- **Send Message** — `sendMessage`: `chatId`, `text`, `parseMode` (None/HTML/MarkdownV2), `replyMarkup` (JSON), `disableWebPagePreview`.
- **Edit Message Text** — `editMessageText`: то же + `messageId`.
- **Delete Message** — `deleteMessage`: `chatId`, `messageId`.
- **Answer Callback Query** — `answerCallbackQuery`: `callbackQueryId`.

`replyMarkup` принимает полный объект клавиатуры:

```json
{
  "inline_keyboard": [
    [{ "text": "Управление СМЭУ Балашиха", "callback_data": "h:11475" }],
    [{ "text": "ПСЧ-202-Балашиха", "callback_data": "h:11194" }]
  ]
}
```

В выражении удобно собирать его из данных:

```
={{ { inline_keyboard: $json.hosts.map(h => [{ text: h.name, callback_data: 'h:' + h.hostid }]) } }}
```

Чтобы убрать клавиатуру при редактировании, передайте `{"inline_keyboard": []}`.

## Разработка

```bash
npm run check      # синтаксическая проверка JS-файлов
npm pack           # собрать tgz
npm run publish:dry
```

## Публикация

1. Подставьте свой репозиторий:

```bash
npm pkg set repository.url="git+https://github.com/<OWNER>/n8n-nodes-telegram-plus.git"
npm pkg set homepage="https://github.com/<OWNER>/n8n-nodes-telegram-plus#readme"
npm pkg set bugs.url="https://github.com/<OWNER>/n8n-nodes-telegram-plus/issues"
```

2. Запушьте и создайте тег:

```bash
git tag v1.1.0 && git push origin main --tags
```

GitHub Actions (`.github/workflows/publish.yml`) проверит синтаксис и опубликует пакет в npm с provenance. Нужен секрет репозитория `NPM_TOKEN` (npm → Access Tokens → Automation).

Перед публикацией проверьте, что имя свободно:

```bash
npm view n8n-nodes-telegram-plus version
```

## Лицензия

[MIT](LICENSE)
