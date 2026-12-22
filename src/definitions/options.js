const { Regex } = require('@companion-module/base')

/** A text option that accepts variables. */
function textOption(id, label, overrides = {}) {
	return { id, type: 'textinput', label, default: '1', useVariables: true, ...overrides }
}

/** A text option for the number of a cue, group, channel or other target. */
function targetOption(id, label) {
	return textOption(id, label, { regex: Regex.FLOAT_OR_INT })
}

function buttonStateOption() {
	return {
		id: 'button',
		type: 'dropdown',
		label: 'State',
		default: 'press',
		choices: [
			{ id: 'press', label: 'Press and Release' },
			{ id: 'hold', label: 'Press and Hold' },
			{ id: 'release', label: 'Release' },
		],
	}
}

module.exports = { textOption, targetOption, buttonStateOption }
