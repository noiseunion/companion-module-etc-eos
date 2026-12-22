const EventEmitter = require('node:events')
const net = require('node:net')
const osc = require('osc')
const { createFraming } = require('./framing')

const RECONNECT_INTERVAL_MS = 5000
const OSC_OPTIONS = { metadata: true }

/** A packet holds either one message, or a bundle of further packets. */
function messagesIn(packet) {
	return packet.packets ? packet.packets.flatMap(messagesIn) : [packet]
}

/**
 * Owns the TCP connection to the console and keeps it alive.
 *
 * Emits `connect`, `disconnect`, `message` ({ address, args }) and `error`.
 */
class EosConnection extends EventEmitter {
	constructor({ host, port, useSlip, reconnectInterval = RECONNECT_INTERVAL_MS }) {
		super()
		this.host = host
		this.port = port
		this.reconnectInterval = reconnectInterval

		this.socket = new net.Socket()
		this.socket.on('connect', () => {
			// Start clean, in case the last connection ended partway through a packet.
			this.framing = createFraming(useSlip)
			this.emit('connect')
		})
		this.socket.on('data', (chunk) => this.receive(chunk))
		this.socket.on('close', () => {
			this.framing = undefined
			this.emit('disconnect')
		})
		this.socket.on('error', (error) => this.emit('error', error))
	}

	open() {
		this.socket.connect(this.port, this.host)
		this.reconnectTimer = setInterval(() => this.reconnect(), this.reconnectInterval)
	}

	reconnect() {
		if (this.socket.readyState === 'closed') this.socket.connect(this.port, this.host)
	}

	send(address, args = []) {
		if (!this.framing) return
		const packet = Buffer.from(osc.writePacket({ address, args }, OSC_OPTIONS))
		this.socket.write(this.framing.encode(packet))
	}

	receive(chunk) {
		for (const packet of this.framing.decode(chunk)) {
			try {
				messagesIn(osc.readPacket(packet, OSC_OPTIONS)).forEach((message) => this.emit('message', message))
			} catch (error) {
				this.emit('error', error)
			}
		}
	}

	close() {
		clearInterval(this.reconnectTimer)
		// A closing socket still emits events, which would otherwise be mistaken for the next connection's.
		this.removeAllListeners()
		this.on('error', () => {})
		this.socket.destroy()
	}
}

module.exports = { EosConnection }
