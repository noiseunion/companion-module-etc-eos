const { parseCueText, isBlankCue } = require('../parsers/cue-text')

function cueVariables(type, { label, duration, intensity }) {
	const variables = { [`cue_${type}_label`]: label }
	if (duration !== undefined) {
		variables[`cue_${type}_duration`] = duration
		// Only the active cue has an intensity variable.
		if (type === 'active') variables.cue_active_intensity = intensity
	}
	return variables
}

/** Tracks the active, pending and previous cues. */
function registerCues(router, { store, checkFeedbacks, timecodes }) {
	const setCue = (type, list, number) => {
		store.publish({ [`cue_${type}_list`]: list, [`cue_${type}_num`]: number })
		timecodes.cueChanged(type, list, number)
		checkFeedbacks(`${type}_cue`)
	}

	for (const type of ['active', 'pending', 'previous']) {
		router.on(new RegExp(`^/eos/out/${type}/cue/([\\d.]+)/([\\d.]+)$`), ({ params: [list, number] }) =>
			setCue(type, list, number),
		)

		router.on(`/eos/out/${type}/cue/text`, ({ values: [text = ''] }) => {
			store.publish(cueVariables(type, parseCueText(text)))
			if (type === 'active' && isBlankCue(text)) setCue(type, '', '')
		})
	}

	for (const type of ['pending', 'previous']) {
		router.on(`/eos/out/${type}/cue`, ({ values }) => {
			if (values.length === 0) setCue(type, '', '')
		})
	}
}

module.exports = { registerCues }
