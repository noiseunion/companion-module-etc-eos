/** Asks Eos for its current state. The answers arrive as ordinary messages. */
class ConsoleSync {
	constructor({ client, store, labels, submasterLevels, timecodes, getConfig, onReset }) {
		this.client = client
		this.store = store
		this.labels = labels
		this.submasterLevels = submasterLevels
		this.timecodes = timecodes
		this.getConfig = getConfig
		this.onReset = onReset
	}

	/** Requests everything. For a new connection, or a different show. */
	start() {
		this.refresh()
		this.labels.surveyAll()
		this.timecodes.refresh()
	}

	/** Requests everything but labels, which don't depend on the selected channel. Eos tells us when they change. */
	refresh() {
		this.store.reset()
		this.onReset()

		this.client.reset()
		this.client.useUser(this.getConfig().user_id)
		this.client.subscribe()
		this.client.requestVersion()
		this.submasterLevels.follow()
	}
}

module.exports = { ConsoleSync }
