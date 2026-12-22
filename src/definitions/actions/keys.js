const { Regex } = require('@companion-module/base')
const { textOption, buttonStateOption } = require('../options')

/** Actions that press the console's own keys. */
function keyActions(client) {
	return {
		blackout: {
			name: 'Key: Blackout',
			options: [],
			callback: async () => client.pressKey('blackout'),
		},

		next_cue: {
			name: 'Key: Go',
			options: [],
			callback: async () => client.holdKey('go_0'),
		},

		stop_back: {
			name: 'Key: Stop/Back',
			options: [],
			callback: async () => client.holdKey('stop'),
		},

		press_key: {
			name: 'Key: Press Key',
			options: [textOption('key', 'Key', { tooltip: "See the module's help for information" })],
			callback: async ({ options }, context) => {
				client.pressKey(await context.parseVariablesInString(options.key))
			},
		},

		softkey: {
			name: 'Softkey',
			options: [textOption('key', 'Softkey', { regex: Regex.NUMBER }), buttonStateOption()],
			callback: async ({ options }, context) => {
				client.softkey(await context.parseVariablesInString(options.key), options.button)
			},
		},
	}
}

module.exports = { keyActions }
