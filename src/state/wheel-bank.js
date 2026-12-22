const { WHEEL_CATEGORIES, WHEELS_PER_CATEGORY } = require('../constants')

/** The name Eos uses for a wheel in an OSC path, such as `x_focus` for "X Focus". */
function oscName(label) {
	return label.replace(/ /g, '_').replace(/\//g, '\\').toLowerCase()
}

/** The encoder wheels for the selected channels, keyed by Eos's wheel number. */
class WheelBank {
	constructor() {
		this.wheels = new Map()
	}

	set(number, wheel) {
		this.wheels.set(number, wheel)
	}

	clear() {
		this.wheels.clear()
	}

	inCategory(category) {
		return [...this.wheels.entries()]
			.filter(([, wheel]) => wheel.category === category)
			.sort(([a], [b]) => a - b)
			.map(([, wheel]) => wheel)
	}

	/** The `catX_wheel_*` variables describing every wheel. */
	toVariables() {
		const variables = {}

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
}

module.exports = { WheelBank }
