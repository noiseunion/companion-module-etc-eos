const { textOption, targetOption } = require('../options')

function intensityAction(client, target, label) {
	return {
		name: `${label} Intensity`,
		options: [
			targetOption('id', label),
			textOption('value', 'Value', {
				tooltip: "A percentage from 0 to 100, or 'out', 'full', 'min', 'max'.",
				default: '100',
				regex: '/^(\\d+|out|full|min|max)$/',
			}),
		],
		callback: async ({ options }, context) => {
			const id = await context.parseVariablesInString(options.id)
			const value = await context.parseVariablesInString(options.value)
			client.setIntensity(target, id, value)
		},
	}
}

/** Actions that set an intensity. */
function intensityActions(client) {
	return {
		channel_intensity: intensityAction(client, 'chan', 'Channel'),
		group_intensity: intensityAction(client, 'group', 'Group'),
		sub_intensity: intensityAction(client, 'sub', 'Submaster'),
	}
}

module.exports = { intensityActions }
