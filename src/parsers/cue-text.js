// Eos describes a cue as "<list>/<cue> <label> <duration> <intensity>%". The label and intensity are optional.
const CUE_TEXT =
	/^(?:[\d.]+\/[\d.]+|[\d.]+)?(?:\/[\d.]+)?(?<label> .*?)? (?<duration>[\d.]+)(?: (?<intensity>[\d.]+%))?$/

/** Splits up a cue's text. Text that doesn't fit the format becomes the label, on its own. */
function parseCueText(text) {
	const groups = text.match(CUE_TEXT)?.groups
	if (!groups) {
		return { label: text }
	}
	return { label: groups.label ?? '', duration: groups.duration, intensity: groups.intensity ?? '' }
}

/** Eos sends an empty or zero-length cue when nothing is active. */
function isBlankCue(text) {
	return text === '' || text.startsWith(' 0.0 ')
}

module.exports = { parseCueText, isBlankCue }
