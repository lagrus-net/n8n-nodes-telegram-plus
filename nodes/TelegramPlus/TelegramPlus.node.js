'use strict';

/**
 * Telegram Plus — n8n node for the Telegram Bot API.
 *
 * Why this node exists: the built-in Telegram node
 *  - cannot build an inline keyboard with a dynamic number of buttons,
 *  - has no request timeout (a stalled connection hangs the execution),
 *  - in some setups bypasses the global proxy.
 *
 * This node:
 *  - takes the full inline keyboard as JSON (any number of rows/buttons),
 *  - calls the API through `helpers.httpRequest` (same path as the HTTP Request
 *    node, so HTTPS_PROXY / NO_PROXY are honoured),
 *  - has an explicit timeout,
 *  - takes token, base URL and an optional per-credential proxy from its own
 *    "Telegram Plus API" credential (telegramPlusApi).
 *
 * No runtime dependencies: it does not require('n8n-workflow').
 */
class TelegramPlus {
	constructor() {
		this.description = {
			displayName: 'Telegram Plus',
			name: 'telegramPlus',
			icon: 'file:telegram.svg',
			group: ['output'],
			version: 1,
			subtitle: '={{ $parameter["operation"] }}',
			description:
				'Telegram Bot API calls with a dynamic inline keyboard, an explicit timeout and proxy support',
			defaults: {
				name: 'Telegram Plus',
			},
			inputs: ['main'],
			outputs: ['main'],
			credentials: [
				{
					name: 'telegramPlusApi',
					required: true,
				},
			],
			properties: [
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					options: [
						{
							name: 'Send Message',
							value: 'sendMessage',
							action: 'Send a message',
							description: 'Send a text message, optionally with an inline keyboard',
						},
						{
							name: 'Edit Message Text',
							value: 'editMessageText',
							action: 'Edit a message',
							description: 'Replace the text (and keyboard) of a message',
						},
						{
							name: 'Delete Message',
							value: 'deleteMessage',
							action: 'Delete a message',
							description: 'Delete a message',
						},
						{
							name: 'Answer Callback Query',
							value: 'answerCallbackQuery',
							action: 'Answer a callback query',
							description: 'Stop the spinner on a pressed inline button',
						},
					],
					default: 'sendMessage',
				},
				{
					displayName: 'Chat ID',
					name: 'chatId',
					type: 'string',
					default: '',
					required: true,
					displayOptions: {
						show: {
							operation: ['sendMessage', 'editMessageText', 'deleteMessage'],
						},
					},
				},
				{
					displayName: 'Text',
					name: 'text',
					type: 'string',
					typeOptions: {
						rows: 3,
					},
					default: '',
					required: true,
					displayOptions: {
						show: {
							operation: ['sendMessage', 'editMessageText'],
						},
					},
				},
				{
					displayName: 'Parse Mode',
					name: 'parseMode',
					type: 'options',
					options: [
						{ name: 'None', value: 'none' },
						{ name: 'HTML', value: 'HTML' },
						{ name: 'MarkdownV2', value: 'MarkdownV2' },
					],
					default: 'HTML',
					displayOptions: {
						show: {
							operation: ['sendMessage', 'editMessageText'],
						},
					},
				},
				{
					displayName: 'Inline Keyboard',
					name: 'replyMarkup',
					type: 'json',
					default: {},
					description:
						'Full inline keyboard object, e.g. {"inline_keyboard":[[{"text":"Host","callback_data":"h:1"}]]}. Leave empty to send without a keyboard.',
					displayOptions: {
						show: {
							operation: ['sendMessage', 'editMessageText'],
						},
					},
				},
				{
					displayName: 'Disable Web Page Preview',
					name: 'disableWebPagePreview',
					type: 'boolean',
					default: false,
					displayOptions: {
						show: {
							operation: ['sendMessage', 'editMessageText'],
						},
					},
				},
				{
					displayName: 'Message ID',
					name: 'messageId',
					type: 'string',
					default: '',
					required: true,
					displayOptions: {
						show: {
							operation: ['editMessageText', 'deleteMessage'],
						},
					},
				},
				{
					displayName: 'Callback Query ID',
					name: 'callbackQueryId',
					type: 'string',
					default: '',
					required: true,
					displayOptions: {
						show: {
							operation: ['answerCallbackQuery'],
						},
					},
				},
				{
					displayName: 'Options',
					name: 'options',
					type: 'collection',
					placeholder: 'Add Option',
					default: {},
					options: [
						{
							displayName: 'Timeout (ms)',
							name: 'timeout',
							type: 'number',
							default: 15000,
							description: 'Request timeout in milliseconds',
						},
					],
				},
			],
		};
	}

	async execute() {
		const items = this.getInputData();
		const returnData = [];
		const credentials = await this.getCredentials('telegramPlusApi');
		const baseUrl = String(credentials.baseUrl || 'https://api.telegram.org').replace(/\/+$/, '');
		const token = credentials.accessToken;
		const proxy = credentials.proxy ? String(credentials.proxy).trim() : '';

		for (let i = 0; i < items.length; i++) {
			const operation = this.getNodeParameter('operation', i);
			const options = this.getNodeParameter('options', i, {});
			const timeout = Number(options.timeout) || 15000;
			const body = {};

			if (operation === 'sendMessage' || operation === 'editMessageText') {
				body.chat_id = this.getNodeParameter('chatId', i);
				body.text = this.getNodeParameter('text', i);

				if (operation === 'editMessageText') {
					body.message_id = Number(this.getNodeParameter('messageId', i));
				}

				const parseMode = this.getNodeParameter('parseMode', i, 'none');
				if (parseMode && parseMode !== 'none') {
					body.parse_mode = parseMode;
				}

				if (this.getNodeParameter('disableWebPagePreview', i, false)) {
					body.disable_web_page_preview = true;
				}

				const markup = this.getNodeParameter('replyMarkup', i, '');
				if (markup !== '' && markup !== undefined && markup !== null) {
					const parsed = typeof markup === 'string' ? JSON.parse(markup) : markup;
					if (parsed && Object.keys(parsed).length > 0) {
						body.reply_markup = parsed;
					}
				}
			} else if (operation === 'deleteMessage') {
				body.chat_id = this.getNodeParameter('chatId', i);
				body.message_id = Number(this.getNodeParameter('messageId', i));
			} else if (operation === 'answerCallbackQuery') {
				body.callback_query_id = this.getNodeParameter('callbackQueryId', i);
			} else {
				throw new Error(`Unknown operation: ${operation}`);
			}

			try {
				const requestOptions = {
					method: 'POST',
					url: `${baseUrl}/bot${token}/${operation}`,
					body,
					json: true,
					timeout,
				};
				if (proxy) {
					requestOptions.proxy = proxy;
				}
				const response = await this.helpers.httpRequest(requestOptions);
				returnData.push({ json: response, pairedItem: { item: i } });
			} catch (error) {
				const message = error && error.message ? error.message : String(error);
				if (this.continueOnFail()) {
					returnData.push({ json: { error: message }, pairedItem: { item: i } });
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}

module.exports = { TelegramPlus };
