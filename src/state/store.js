/** Holds what we know about the console, and publishes the parts exposed as Companion variables. */
class StateStore {
	constructor(setVariableValues) {
		this.setVariableValues = setVariableValues
		this.values = {}
	}

	get(key) {
		return this.values[key]
	}

	/** Remembers values without publishing them. */
	set(values) {
		Object.assign(this.values, values)
	}

	/** Remembers values and updates the matching variables. */
	publish(values) {
		this.set(values)
		this.setVariableValues(values)
	}

	/** Forgets everything except the connection state. Variables keep their last value until Eos sends a new one. */
	reset() {
		this.values = { connected: this.values.connected }
	}
}

module.exports = { StateStore }
