const { WHEEL_CATEGORIES, WHEELS_PER_CATEGORY } = require('../constants')
const { variableForWheel } = require('../definitions/wheel-parameters')
const { changedValues } = require('./changed-values')

/** The name Eos uses for a wheel in an OSC path, such as `x_focus` for "X Focus". */
function oscName(label) {
	return label.replace(/ /g, '_').replace(/\//g, '\\').toLowerCase()
}

/** The variables for a wheel that has its own, such as pan. */
function parameterVariables(wheel) {
	const variable = variableForWheel(wheel.label)
	return variable ? { [`${variable}_stringval`]: wheel.stringValue, [`${variable}_floatval`]: wheel.floatValue } : {}
}

/**
 * The encoder wheels for the selected channels, keyed by Eos's wheel number.
 *
 * Eos only sends wheels that changed, and a nameless one in place of each that no longer applies. Keeping track of them
 * is enough to follow the selection.
 */
class WheelBank {
	constructor() {
		this.wheels = new Map()
		this.published = {}
	}

	/** Returns the variables to update straight away. The rest wait until `changes()`. */
	set(number, wheel) {
		if (!wheel.label) {
			this.wheels.delete(number)
			return {}
		}
		this.wheels.set(number, wheel)
		const variables = parameterVariables(wheel)
		Object.assign(this.published, variables)
		return variables
	}

	clear() {
		this.wheels.clear()
	}

	inOrder() {
		return [...this.wheels.entries()].sort(([a], [b]) => a - b).map(([, wheel]) => wheel)
	}

	inCategory(category) {
		return this.inOrder().filter((wheel) => wheel.category === category)
	}

	/** Every variable that describes the current wheels. */
	toVariables() {
		const variables = Object.assign({}, ...this.inOrder().map(parameterVariables))

		for (const category of WHEEL_CATEGORIES) {
			const wheels = this.inCategory(category)
			variables[`cat${category}_wheel_count`] = wheels.length

			wheels.slice(0, WHEELS_PER_CATEGORY).forEach((wheel, index) => {
				const prefix = `cat${category}_wheel_${index + 1}`
				variables[`${prefix}_label`] = wheel.label
				variables[`${prefix}_stringval`] = wheel.stringValue
				variables[`${prefix}_floatval`] = wheel.floatValue
				variables[`${prefix}_oscname`] = oscName(wheel.label)
			})
		}

		return variables
	}

	/** The variables that changed since last time, blanking those for wheels that are gone. */
	changes() {
		const variables = this.toVariables()
		const changes = changedValues(this.published, variables)
		this.published = variables
		return changes
	}
}

module.exports = { WheelBank }
