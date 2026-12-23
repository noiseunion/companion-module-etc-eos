const { parseArguments } = require('../../osc/arguments')
const { textOption } = require('../options')

/** Actions that send whatever the user types. */
function commandActions(client) {
	return {
		custom_cmd: {
			name: 'Custom Command',
			options: [
				{
					id: 'before',
					type: 'dropdown',
					label: 'Before',
					default: 'clear',
					tooltip: 'Clear or keep any existing command.',
					choices: [
						{ id: 'clear', label: 'Clear command line' },
						{ id: 'keep', label: 'Keep command line' },
					],
				},
				{ id: 'cmd', type: 'textinput', label: 'Command', tooltip: 'The command to run.', useVariables: true },
				{
					id: 'after',
					type: 'dropdown',
					label: 'After',
					default: 'run',
					tooltip: 'Add the command to the command line or run it.',
					choices: [
						{ id: 'add', label: 'Add to command line' },
						{ id: 'run', label: 'Run this command' },
					],
				},
			],
			callback: async ({ options }, context) => {
				const text = await context.parseVariablesInString(options.cmd || '')
				client.command(text, { clear: options.before === 'clear', run: options.after !== 'add' })
			},
		},

		custom_osc: {
			name: 'Custom Command (OSC)',
			options: [textOption('osc_path', 'OSC path', { default: '/eos/path' })],
			callback: async ({ options }, context) => {
				client.send(await context.parseVariablesInString(options.osc_path || ''))
			},
		},

		send_multiple: {
			name: 'Custom Command (OSC) with args',
			options: [
				textOption('osc_path', 'OSC Path', { default: '/eos/path' }),
				textOption('osc_args', 'Arguments', { default: '1 "test" 2.5' }),
			],
			callback: async ({ options }, context) => {
				const path = await context.parseVariablesInString(options.osc_path || '')
				const args = await context.parseVariablesInString(options.osc_args || '')
				client.send(path, parseArguments(args))
			},
		},
	}
}

module.exports = { commandActions }
