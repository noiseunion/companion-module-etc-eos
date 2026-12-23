const { BUILT_IN_EFFECTS } = require('../constants')
const { labelsToPoll } = require('../config')

const range = (first, last) => Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => first + index)

/** The numbers of the targets that come with Eos. */
function builtInNumbers(type) {
	return type === 'fx' ? range(BUILT_IN_EFFECTS.first, BUILT_IN_EFFECTS.last) : []
}

/** The numbers that always have a label variable, whether or not they exist in the show. */
function labelNumbers(type, config) {
	const count = labelsToPoll(config)
	return [...range(1, count), ...builtInNumbers(type).filter((number) => number > count)]
}

module.exports = { builtInNumbers, labelNumbers }
