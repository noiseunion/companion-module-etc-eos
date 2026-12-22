const net = require('node:net')
const osc = require('osc')
const { createFraming } = require('../../src/osc/framing')
const { waitFor } = require('./wait-for')

const OSC_OPTIONS = { metadata: true }

/** A console that listens on a real TCP port, and records everything sent to it. */
class FakeEos {
	constructor({ useSlip = true } = {}) {
		this.useSlip = useSlip
		this.received = []
		this.connections = 0
		this.server = net.createServer((socket) => this.accept(socket))
	}

	async start() {
		await new Promise((resolve) => this.server.listen(0, '127.0.0.1', resolve))
		this.port = this.server.address().port
	}

	accept(socket) {
		this.connections++
		this.socket = socket
		this.framing = createFraming(this.useSlip)
		socket.on('error', () => {})
		socket.on('data', (chunk) => {
			for (const packet of this.framing.decode(chunk)) this.received.push(osc.readPacket(packet, OSC_OPTIONS))
		})
	}

	/** Sends a message from the console. */
	say(address, ...args) {
		this.sendPacket({ address, args })
	}

	sendPacket(packet) {
		this.sendRaw(Buffer.from(osc.writePacket(packet, OSC_OPTIONS)))
	}

	sendRaw(bytes) {
		this.socket.write(this.framing.encode(bytes))
	}

	addresses() {
		return this.received.map(({ address }) => address)
	}

	async waitForMessage(address) {
		await waitFor(() => this.addresses().includes(address))
		return this.received.find((message) => message.address === address)
	}

	dropConnection() {
		this.socket.destroy()
	}

	async stop() {
		this.socket?.destroy()
		await new Promise((resolve) => this.server.close(resolve))
	}
}

module.exports = { FakeEos }
