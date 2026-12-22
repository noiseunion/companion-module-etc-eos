const { CreateConvertToBooleanFeedbackUpgradeScript } = require('@companion-module/base')
const { DEFAULT_NUM_LABELS } = require('./constants')

/** 2.2.3 added the "Labels to poll" setting, so older configs need a usable value. */
function addLabelsToPoll(_context, props) {
	const changes = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }

	if (props.config) {
		const count = Number(props.config.num_labels)
		if (!Number.isFinite(count) || Math.floor(count) <= 0) {
			props.config.num_labels = DEFAULT_NUM_LABELS
			changes.updatedConfig = props.config
		}
	}

	return changes
}

// Companion remembers how many of these have run. Only ever add to the end.
module.exports = [
	CreateConvertToBooleanFeedbackUpgradeScript({
		macroisfired: true,
		pending_cue: true,
		active_cue: true,
		connected: true,
	}),
	addLabelsToPoll,
]
