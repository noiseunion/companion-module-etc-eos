const { LABEL_TYPES } = require('../constants')
const { labelsToPoll } = require('../config')

/** Asks Eos for its current state. The answers arrive as ordinary messages. */
class ConsoleSync {
	constructor({ client, store, getConfig, onReset }) {
		this.client = client
		this.store = store
		this.getConfig = getConfig
		this.onReset = onReset
	}

	/** Requests everything. For a new connection, or a different show. */
	start() {
		this.refresh()
		this.requestLabels()
	}

	/** Requests everything but labels, which don't depend on the selected channel. Eos tells us when they change. */
	refresh() {
		this.store.reset()
		this.onReset()

		this.client.reset()
		this.client.useUser(this.getConfig().user_id)
		this.client.subscribe()
		this.client.requestVersion()
	}

	requestLabels() {
		const count = labelsToPoll(this.getConfig())
		for (const type of LABEL_TYPES) {
			for (let number = 1; number <= count; number++) {
				this.client.requestLabel(type, number)
			}
		}
	}
}

module.exports = { ConsoleSync }
