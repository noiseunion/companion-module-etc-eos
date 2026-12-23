const { labelLimit } = require('../config')
const { BUILT_IN_EFFECTS, LABEL_TYPES, OFTEN_UNNAMED_TYPES } = require('../constants')

// A space lets buttons tell an unnamed target from one that doesn't exist.
const UNNAMED = ' '

/** The numbers of the targets that come with Eos. */
function builtInNumbers(type) {
	if (type !== 'fx') return []
	const { first, last } = BUILT_IN_EFFECTS
	return Array.from({ length: last - first + 1 }, (_, index) => String(first + index))
}

const variableId = (type, number) => `${type}_label_${number}`

/**
 * Knows which targets exist in the show, and their labels.
 *
 * To survey a type we ask how many there are, then request each by its position in the list. That finds every target,
 * including decimals, without asking for ones that don't exist. Numbers are kept as strings, as they are in addresses.
 */
class LabelBook {
	/**
	 * @param onListChanged  Called when a target comes or goes.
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

	get limit() {
		return labelLimit(this.getConfig())
	}

	/** Whether there may be targets we aren't tracking. A change to one could then change which ones we should. */
	isLimited() {
		return this.limit !== Infinity
	}

	survey(type) {
		this.client.requestCount(type)
	}

	surveyAll() {
		LABEL_TYPES.forEach((type) => this.survey(type))
	}

	counted(type, total) {
		const count = Math.min(total, this.limit)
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
		if (isNew) this.onListChanged()

		const survey = this.surveys.get(type)
		survey?.found.add(number)
		if (survey?.found.size === survey?.count) this.finishSurvey(type)
	}

	missing(type, number) {
		const existed = this.labels.get(type).delete(number)
		this.store.publish({ [variableId(type, number)]: '' })
		this.onMissing(type, number)
		if (existed) this.onListChanged()
	}

	/** Drops targets the survey didn't come across. They were deleted, or belong to a show that's no longer open. */
	finishSurvey(type) {
		const survey = this.surveys.get(type)
		if (!survey) return
		this.surveys.delete(type)

		// Eos leaves its own effects out of the count.
		const builtIn = builtInNumbers(type)
			.filter((number) => !survey.found.has(number))
			.slice(0, this.limit - survey.found.size)

		for (const number of [...this.labels.get(type).keys()]) {
			if (!survey.found.has(number) && !builtIn.includes(number)) this.missing(type, number)
		}
		builtIn.forEach((number) => this.client.requestLabel(type, number))
	}

	/** Every target that exists, as { type, number } pairs in numerical order. */
	targets() {
		return LABEL_TYPES.flatMap((type) => this.numbers(type).map((number) => ({ type, number })))
	}

	numbers(type) {
		return [...this.labels.get(type).keys()].sort((a, b) => a - b)
	}

	toVariables() {
		return Object.fromEntries(
			this.targets().map(({ type, number }) => [variableId(type, number), this.labels.get(type).get(number)]),
		)
	}
}

module.exports = { LabelBook, variableId }
