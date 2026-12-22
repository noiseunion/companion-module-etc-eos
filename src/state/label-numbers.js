const { BUILT_IN_EFFECTS } = require('../constants')
const { labelsToPoll } = require('../config')

const range = (first, last) => Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => first + index)

/** The numbers whose labels we follow, for one type of target. */
function labelNumbers(type, config) {
	const count = labelsToPoll(config)
	const numbers = range(1, count)
	if (type !== 'fx') return numbers
	return [...numbers, ...range(Math.max(count + 1, BUILT_IN_EFFECTS.first), BUILT_IN_EFFECTS.last)]
}

module.exports = { labelNumbers, range }
