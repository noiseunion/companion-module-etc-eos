const { combineRgb } = require('@companion-module/base')
const { buttonPreset, WHITE } = require('./button')

const FIRING_GREEN = combineRgb(0, 128, 0)

function macroPreset(number) {
	return buttonPreset({
		category: 'Macros',
		name: `Macro ${number}`,
		text: `M${number}\n$(etc-eos:macro_label_${number})`,
		style: { show_topbar: false },
		press: { actionId: 'run_macro', options: { macro: `${number}` } },
		feedbacks: [
			{
				feedbackId: 'macroisfired',
				options: { number: `${number}` },
				style: { color: WHITE, bgcolor: FIRING_GREEN },
			},
		],
	})
}

function macroPresets(count) {
	const presets = {}
	for (let number = 1; number <= count; number++) {
		presets[`macro_${number}`] = macroPreset(number)
	}
	return presets
}

module.exports = { macroPresets }
