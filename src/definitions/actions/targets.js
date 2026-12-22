const { Regex } = require('@companion-module/base')
const { textOption, targetOption, buttonStateOption } = require('../options')

/** Actions that fire a cue, macro, preset or submaster. */
function targetActions(client) {
	return {
		run_cue: {
			name: 'Key: Run Cue',
			options: [targetOption('list', 'Cue List'), targetOption('number', 'Cue Number')],
			callback: async ({ options }, context) => {
				const list = await context.parseVariablesInString(options.list)
				const number = await context.parseVariablesInString(options.number)
				client.fireCue(list, number)
			},
		},

		run_macro: {
			name: 'Key: Run Macro',
			options: [targetOption('macro', 'Macro')],
			callback: async ({ options }, context) => {
				client.fireMacro(await context.parseVariablesInString(options.macro))
			},
		},

		fire_preset: {
			name: 'Fire Preset',
			options: [targetOption('preset', 'Preset')],
			callback: async ({ options }, context) => {
				client.firePreset(await context.parseVariablesInString(options.preset))
			},
		},

		sub_bump: {
			name: 'Submaster Bump',
			options: [textOption('sub', 'Submaster', { regex: Regex.NUMBER }), buttonStateOption()],
			callback: async ({ options }, context) => {
				client.bumpSubmaster(await context.parseVariablesInString(options.sub), options.button)
			},
		},
	}
}

module.exports = { targetActions }
