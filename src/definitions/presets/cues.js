const { buttonPreset } = require('./button')

// "#" is a placeholder for the user to replace.
const CUE = { list: '1', number: '#' }

function cuePresets() {
	return {
		cue_trigger: buttonPreset({
			category: 'Cues',
			name: 'A button to trigger a cue, and feedbacks to show if the cue is active.',
			text: 'Cue\n#',
			press: { actionId: 'run_cue', options: { ...CUE } },
			feedbacks: [
				{ feedbackId: 'pending_cue', options: { ...CUE } },
				{ feedbackId: 'active_cue', options: { ...CUE } },
			],
		}),

		cue_stop: buttonPreset({
			category: 'Cues',
			name: 'The Stop/Back cue button',
			text: 'Stop/Back',
			press: { actionId: 'stop_back', options: {} },
		}),

		cue_go: buttonPreset({
			category: 'Cues',
			name: "The Go cue button. Also shows the cue's intensity.",
			text: 'Go $(etc-eos:cue_pending_num)\\n$(etc-eos:cue_active_intensity)',
			press: { actionId: 'next_cue', options: {} },
		}),
	}
}

module.exports = { cuePresets }
