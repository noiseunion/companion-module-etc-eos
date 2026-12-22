// A wheel's text looks like "Pan [45]".
const WHEEL_TEXT = /^([^[]*)\s*\[([^\]]*)\]/

function parseWheelText(text) {
	const match = text.match(WHEEL_TEXT)
	return match ? { label: match[1].trimEnd(), stringValue: match[2] } : { label: text, stringValue: '0' }
}

/** Builds a wheel from the arguments of an `/eos/out/active/wheel/<number>` message. */
function parseWheel([text = '', category, level]) {
	return {
		...parseWheelText(text),
		category: category || 0,
		floatValue: level == null ? 0 : Number(level).toFixed(3),
	}
}

module.exports = { parseWheel }
