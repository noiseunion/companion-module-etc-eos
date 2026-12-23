const variableId = (number) => `sub_type_${number}`

/** Knows whether each submaster is "Additive", "Inhibitive", or another type, in Eos's own words. */
class SubmasterTypes {
	constructor({ store }) {
		this.store = store
		this.types = {}
	}

	found(number, type = '') {
		this.types[variableId(number)] = type
		this.store.publish({ [variableId(number)]: type })
	}

	missing(number) {
		delete this.types[variableId(number)]
		this.store.publish({ [variableId(number)]: '' })
	}

	toVariables() {
		return this.types
	}
}

module.exports = { SubmasterTypes, variableId }
