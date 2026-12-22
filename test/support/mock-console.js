const EventEmitter = require('node:events')

/** Stands in for EosConnection, with an Eos console at the other end. Records everything sent to it. */
class MockConsole extends EventEmitter {
	constructor(options) {
		super()
		MockConsole.instances.push(this)
		this.options = options
		this.received = []
		this.open = jest.fn()
		this.close = jest.fn()
	}

	send(address, args) {
		this.received.push({ address, args })
	}

	accept() {
		this.emit('connect')
	}

	drop() {
		this.emit('disconnect')
	}

	/** Sends a message from the console. */
	say(address, ...values) {
		this.emit('message', { address, args: values.map((value) => ({ value })) })
	}

	addresses() {
		return this.received.map(({ address }) => address)
	}
}

MockConsole.instances = []

module.exports = { MockConsole }
