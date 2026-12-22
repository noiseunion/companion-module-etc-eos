const { combineRgb, Regex } = require('@companion-module/base')

const WHITE = combineRgb(255, 255, 255)
const RED = combineRgb(255, 0, 0)
const ORANGE = combineRgb(204, 102, 0)
const GREEN = combineRgb(51, 102, 0)

function booleanFeedback({ name, description, bgcolor, options, isActive }) {
	return {
		type: 'boolean',
		name,
		description,
		defaultStyle: { bgcolor, color: WHITE },
		options,
		callback: (feedback) => isActive(feedback.options),
	}
}

function cueFeedback(store, type, { name, description, bgcolor }) {
	return booleanFeedback({
		name,
		description,
		bgcolor,
		options: [
			{ id: 'list', type: 'textinput', label: 'Cue List', default: '1', regex: Regex.NUMBER },
			{ id: 'number', type: 'textinput', label: 'Cue Number', default: '1', regex: Regex.FLOAT_OR_INT },
		],
		isActive: ({ list, number }) => list === store.get(`cue_${type}_list`) && number === store.get(`cue_${type}_num`),
	})
}

function getFeedbackDefinitions(store) {
	return {
		macroisfired: booleanFeedback({
			name: 'When macro is firing',
			description: "Changes the button's style while this macro is fired.",
			bgcolor: RED,
			options: [{ id: 'number', type: 'textinput', label: 'Macro ID', default: '1', regex: Regex.INT }],
			isActive: ({ number }) => number === store.get('macro_fired'),
		}),

		pending_cue: cueFeedback(store, 'pending', {
			name: 'When cue is pending',
			description: "Changes the button's style when this cue is pending.",
			bgcolor: ORANGE,
		}),

		active_cue: cueFeedback(store, 'active', {
			name: 'When cue is active',
			description: "Changes the button's style when this cue is active.",
			bgcolor: GREEN,
		}),

		previous_cue: cueFeedback(store, 'previous', {
			name: 'When cue is the previous cue',
			description: "Changes the button's style when this cue is previous.",
			bgcolor: GREEN,
		}),

		connected: booleanFeedback({
			name: 'When connection to console changes',
			description: 'Changes colors when the connection state to the console changes.',
			bgcolor: GREEN,
			options: [{ id: 'connected', type: 'checkbox', label: 'Is connected', default: true }],
			isActive: ({ connected }) => connected === store.get('connected'),
		}),
	}
}

module.exports = { getFeedbackDefinitions }
