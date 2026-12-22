const { buttonPreset } = require('./button')

function statusPresets() {
	return {
		show_cue: buttonPreset({
			category: 'Status',
			name: 'Shows the current cue number and label',
			text: 'Live cue:\\n$(etc-eos:cue_active_num): $(etc-eos:cue_active_label)',
			size: '7',
		}),

		show_showname: buttonPreset({
			category: 'Status',
			name: 'Shows the current show name',
			text: 'Show name:\\n$(etc-eos:show_name)',
			size: '7',
		}),

		show_cmd: buttonPreset({
			category: 'Status',
			name: 'Shows the command line for the current user.',
			text: '$(etc-eos:cmd)',
			size: '7',
		}),
	}
}

module.exports = { statusPresets }
