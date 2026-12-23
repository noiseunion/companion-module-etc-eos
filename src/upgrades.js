const { CreateConvertToBooleanFeedbackUpgradeScript } = require('@companion-module/base')
const { ALL_LABELS } = require('./constants')

/** 2.2.3 added the "Labels to poll" setting, so older configs need a usable value. */
function addLabelsToPoll(_context, props) {
	const changes = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }

	if (props.config) {
		const count = Number(props.config.num_labels)
		if (!Number.isFinite(count) || Math.floor(count) <= 0) {
			props.config.num_labels = 30
			changes.updatedConfig = props.config
		}
	}

	return changes
}

/**
 * "Labels to poll" used to be the highest number to look for. It's now the most labels to track, so an old value could
 * leave out labels that people already use. Track them all instead.
 */
function trackAllLabels(_context, props) {
	if (props.config) props.config.num_labels = ALL_LABELS
	return { updatedConfig: props.config ?? null, updatedActions: [], updatedFeedbacks: [] }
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
	trackAllLabels,
]
