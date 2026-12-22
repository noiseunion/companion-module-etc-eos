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

	start() {
		this.store.reset()
		this.onReset()

		this.client.reset()
		this.client.useUser(this.getConfig().user_id)
		this.client.subscribe()
		this.client.requestVersion()
		this.requestLabels()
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
