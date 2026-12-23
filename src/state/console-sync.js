/** Asks Eos for its current state. The answers arrive as ordinary messages. */
class ConsoleSync {
	constructor({ client, store, labels, submasterLevels, timecodes, directSelects, getConfig, onReset }) {
		this.client = client
		this.store = store
		this.labels = labels
		this.submasterLevels = submasterLevels
		this.timecodes = timecodes
		this.directSelects = directSelects
		this.getConfig = getConfig
		this.onReset = onReset
	}

	/**
	 * Requests everything. For a new connection, or a different show.
	 *
	 * After this, Eos sends changes as they happen. Selecting a channel is one of those, so it doesn't need another request.
	 */
	start() {
		this.store.reset()
		this.onReset()

		this.client.reset()
		this.client.useUser(this.getConfig().user_id)
		this.client.subscribe()
		this.client.requestVersion()
		this.submasterLevels.follow()
		this.directSelects.reopenAll()
		this.labels.surveyAll()
		this.timecodes.refresh()
	}
}

module.exports = { ConsoleSync }
