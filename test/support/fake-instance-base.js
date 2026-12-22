/** Stands in for Companion's InstanceBase, recording what the module tells Companion. */
class FakeInstanceBase {
	constructor() {
		this.variables = {}
		this.checkedFeedbacks = []
		this.logs = []
		this.statuses = []
	}

	setActionDefinitions(actions) {
		this.actions = actions
	}

	setFeedbackDefinitions(feedbacks) {
		this.feedbacks = feedbacks
	}

	setPresetDefinitions(presets) {
		this.presets = presets
	}

	setVariableDefinitions(definitions) {
		this.variableDefinitions = definitions
	}

	setVariableValues(values) {
		Object.assign(this.variables, values)
	}

	checkFeedbacks(...ids) {
		this.checkedFeedbacks.push(...ids)
	}

	updateStatus(status, message) {
		this.statuses.push({ status, message })
	}

	log(level, message) {
		this.logs.push({ level, message })
	}
}

module.exports = { FakeInstanceBase }
