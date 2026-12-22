const EventEmitter = require('node:events')

/** Stands in for a TCP socket. Tests decide when it connects, receives and closes. */
class MockSocket extends EventEmitter {
	constructor() {
		super()
		this.readyState = 'closed'
		this.written = []
		this.connect = jest.fn(() => {
			this.readyState = 'opening'
		})
		this.destroy = jest.fn(() => {
			this.readyState = 'closed'
		})
	}

	write(bytes) {
		this.written.push(bytes)
	}

	accept() {
		this.readyState = 'open'
		this.emit('connect')
	}

	drop() {
		this.readyState = 'closed'
		this.emit('close')
	}
}

module.exports = { MockSocket }
