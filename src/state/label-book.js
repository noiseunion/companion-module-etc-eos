const { LABEL_TYPES, OFTEN_UNNAMED_TYPES } = require('../constants')
const { builtInNumbers, labelNumbers } = require('./label-numbers')

// A space lets buttons tell an unnamed target from one that doesn't exist.
const UNNAMED = ' '

const variableId = (type, number) => `${type}_label_${number}`

/**
 * Knows which targets exist in the show, and their labels.
 *
 * To survey a type we ask how many there are, then request each by its position in the list. That finds every target,
 * including decimals, without asking for ones that don't exist. Numbers are kept as strings, as they are in addresses.
 */
class LabelBook {
	/**
	 * @param onListChanged  Called when a target outside the "Labels to poll" range comes or goes.
	 * @param onMissing      Called with the type and number of a target that doesn't exist, or no longer does.
	 */
	constructor({ client, store, getConfig, onListChanged, onMissing }) {
		this.client = client
		this.store = store
		this.getConfig = getConfig
		this.onListChanged = onListChanged
		this.onMissing = onMissing
		this.labels = new Map(LABEL_TYPES.map((type) => [type, new Map()]))
		this.surveys = new Map()
	}

	survey(type) {
		this.client.requestCount(type)
	}

	surveyAll() {
		LABEL_TYPES.forEach((type) => this.survey(type))
	}

	counted(type, count) {
		this.surveys.set(type, { count, found: new Set() })
		if (count === 0) this.finishSurvey(type)
		for (let index = 0; index < count; index++) this.client.requestByIndex(type, index)
	}

	found(type, number, label) {
		const labels = this.labels.get(type)
		const isNew = !labels.has(number)
		const text = label || (OFTEN_UNNAMED_TYPES.includes(type) ? UNNAMED : '')

		labels.set(number, text)
		this.store.publish({ [variableId(type, number)]: text })
		if (isNew) this.noteListChange(type, number)

		const survey = this.surveys.get(type)
		survey?.found.add(number)
		if (survey?.found.size === survey?.count) this.finishSurvey(type)
	}

	missing(type, number) {
		const existed = this.labels.get(type).delete(number)
		this.store.publish({ [variableId(type, number)]: '' })
		this.onMissing(type, number)
		if (existed) this.noteListChange(type, number)
	}

	/** Drops targets the survey didn't come across. They were deleted, or belong to a show that's no longer open. */
	finishSurvey(type) {
		const survey = this.surveys.get(type)
		if (!survey) return
		this.surveys.delete(type)

		for (const number of [...this.labels.get(type).keys()]) {
			if (!survey.found.has(number)) this.missing(type, number)
		}
		for (const number of builtInNumbers(type)) {
			if (!survey.found.has(String(number))) this.client.requestLabel(type, number)
		}
	}

	noteListChange(type, number) {
		if (!labelNumbers(type, this.getConfig()).includes(Number(number))) this.onListChanged()
	}

	/** Every target that exists, as { type, number } pairs in numerical order. */
	targets() {
		return [...this.labels].flatMap(([type, labels]) =>
			[...labels.keys()].sort((a, b) => a - b).map((number) => ({ type, number })),
		)
	}

	toVariables() {
		return Object.fromEntries(
			this.targets().map(({ type, number }) => [variableId(type, number), this.labels.get(type).get(number)]),
		)
	}
}

module.exports = { LabelBook, variableId }
