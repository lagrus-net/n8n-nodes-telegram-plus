'use strict';

/**
 * Credential for the Telegram Plus node.
 *
 * Kept separate from the built-in `telegramApi` credential because that one
 * cannot carry a per-credential proxy setting: its fields are fixed by n8n.
 *
 * The `proxy` field is passed to helpers.httpRequest and takes precedence over
 * the global HTTP_PROXY / HTTPS_PROXY environment variables.
 */
class TelegramPlusApi {
	constructor() {
		this.name = 'telegramPlusApi';
		this.displayName = 'Telegram Plus API';
		this.documentationUrl = 'https://core.telegram.org/bots/api';
		this.properties = [
			{
				displayName: 'Access Token',
				name: 'accessToken',
				type: 'string',
				typeOptions: { password: true },
				default: '',
				required: true,
				description: 'Bot token from @BotFather, e.g. 123456789:AA...',
			},
			{
				displayName: 'Base URL',
				name: 'baseUrl',
				type: 'string',
				default: 'https://api.telegram.org',
				description: 'Base URL of the Telegram Bot API',
			},
			{
				displayName: 'Proxy',
				name: 'proxy',
				type: 'string',
				default: '',
				placeholder: 'http://192.168.77.72:1081',
				description:
					'Optional HTTP proxy for Telegram API requests. Takes precedence over the global HTTP_PROXY / HTTPS_PROXY environment variables.',
			},
		];
	}
}

module.exports = { TelegramPlusApi };
