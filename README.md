# n8n-nodes-telegram-plus

[![npm version](https://img.shields.io/npm/v/n8n-nodes-telegram-plus.svg)](https://www.npmjs.com/package/n8n-nodes-telegram-plus)
[![license](https://img.shields.io/npm/l/n8n-nodes-telegram-plus.svg)](LICENSE)
[![n8n community node](https://img.shields.io/badge/n8n-community%20node-ff6d5a)](https://docs.n8n.io/integrations/community-nodes/)

A Telegram Bot API node for [n8n](https://n8n.io) that fills the gaps of the built-in Telegram node.

## Why this node

| Built-in `n8n-nodes-base.telegram` | Telegram Plus |
|---|---|
| Inline keyboard is a fixed set of fields — the number of buttons is fixed in the node | `Inline Keyboard` takes a JSON object, so any number of rows and buttons works |
| No request timeout — a stalled connection keeps the execution running | `Options → Timeout (ms)`, 15 000 by default |
| In some setups it bypasses the global proxy | calls go through `helpers.httpRequest`; the proxy can be set **per credential** and takes precedence over `HTTP_PROXY` / `HTTPS_PROXY` |
| The token has to be stored somewhere in the workflow | its own **Telegram Plus API** credential holds the token, base URL and proxy |

The package has no runtime dependencies (it does not `require('n8n-workflow')`), so it can be installed from npm or copied into the n8n container.

## Installation

### n8n GUI

**Settings → Community nodes → Install** → `n8n-nodes-telegram-plus`.

### npm

```bash
npm install n8n-nodes-telegram-plus
```

### Manual (offline, into a Docker container)

```bash
docker cp n8n-nodes-telegram-plus n8n:/home/node/.n8n/nodes/n8n-nodes-telegram-plus
docker exec n8n sh -c "cd /home/node/.n8n/nodes && npm install ./n8n-nodes-telegram-plus --no-audit --no-fund"
docker restart n8n
```

After the restart the **Telegram Plus** node (`n8n-nodes-telegram-plus.telegramPlus`) and the **Telegram Plus API** credential appear in the editor.

## Credentials

### Telegram Plus API (`telegramPlusApi`)

| Field | Required | Description |
|---|---|---|
| **Access Token** | yes | Bot token from [@BotFather](https://t.me/BotFather), e.g. `123456789:AA...` |
| **Base URL** | no | Defaults to `https://api.telegram.org` |
| **Proxy** | no | HTTP proxy used only for Telegram requests, e.g. `http://10.0.0.2:1081`. Overrides the global `HTTP_PROXY` / `HTTPS_PROXY` variables |

A separate credential type is required because the built-in `telegramApi` credential has a fixed set of fields and cannot carry a proxy setting.

The credential has no test request on purpose: n8n runs credential tests without the custom proxy, so the test would fail on networks where Telegram is reachable only through the proxy.

## Operations

| Operation | Parameters |
|---|---|
| **Send Message** (`sendMessage`) | `Chat ID`, `Text`, `Parse Mode` (None / HTML / MarkdownV2), `Inline Keyboard`, `Disable Web Page Preview` |
| **Edit Message Text** (`editMessageText`) | the same plus `Message ID` |
| **Delete Message** (`deleteMessage`) | `Chat ID`, `Message ID` |
| **Answer Callback Query** (`answerCallbackQuery`) | `Callback Query ID` |

### Inline keyboard

`Inline Keyboard` accepts the complete `reply_markup` object:

```json
{
  "inline_keyboard": [
    [{ "text": "Router 1", "callback_data": "h:101" }],
    [{ "text": "Router 2", "callback_data": "h:102" }]
  ]
}
```

It can be built from item data with an expression, which is what makes the keyboard dynamic:

```
={{ { inline_keyboard: $json.hosts.map(h => [{ text: h.name, callback_data: 'h:' + h.hostid }]) } }}
```

Pass `{"inline_keyboard": []}` to `Edit Message Text` to remove the keyboard from a message.

## Compatibility

- n8n 1.x (community nodes enabled).
- Node.js 18 or newer.

## Development

```bash
npm run check        # syntax check of the node and credential files
npm pack             # build the .tgz
npm run publish:dry  # inspect what would be published
```

## Publishing (maintainers)

1. Point the package metadata at your repository:

```bash
npm pkg set repository.url="git+https://github.com/<OWNER>/n8n-nodes-telegram-plus.git"
npm pkg set homepage="https://github.com/<OWNER>/n8n-nodes-telegram-plus#readme"
npm pkg set bugs.url="https://github.com/<OWNER>/n8n-nodes-telegram-plus/issues"
```

2. Make sure the package name is free:

```bash
npm view n8n-nodes-telegram-plus version
```

3. Push and tag. `.github/workflows/publish.yml` runs the syntax check and publishes to npm with provenance. Add an `NPM_TOKEN` repository secret (npm → Access Tokens → **Automation**):

```bash
git tag v1.1.0
git push origin main --tags
```

You can also publish manually with `npm publish --access public`.

## License

[MIT](LICENSE)
