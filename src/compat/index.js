const eos2 = require('./eos-2')

/**
 * How messages from other versions of Eos differ from the form the rest of the module is written for, which is Eos 3.
 *
 * Each one has `matches(message)` and `translate(message)`. They go by the shape of a message rather than the version of
 * Eos, because Eos sends its encoders before its version.
 */
const TRANSLATIONS = [...eos2]

/** Rewrites a message into the form the module understands. Those already in that form come back untouched. */
function translateMessage(message) {
	return TRANSLATIONS.find(({ matches }) => matches(message))?.translate(message) ?? message
}

module.exports = { translateMessage }
