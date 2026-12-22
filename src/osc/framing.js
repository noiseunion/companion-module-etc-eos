const slip = require('slip')

const LENGTH_BYTES = 4

/** Marks where each packet starts and ends by putting its length in front. Used on port 3032 (OSC 1.0). */
class LengthPrefixFraming {
	constructor() {
		this.buffer = Buffer.alloc(0)
	}

	encode(packet) {
		const length = Buffer.alloc(LENGTH_BYTES)
		length.writeUInt32BE(packet.length)
		return Buffer.concat([length, packet])
	}

	/** Takes the next chunk of the stream, and returns the packets it completes. */
	decode(chunk) {
		this.buffer = Buffer.concat([this.buffer, chunk])
		const packets = []

		while (this.buffer.length >= LENGTH_BYTES) {
			const end = LENGTH_BYTES + this.buffer.readUInt32BE()
			if (this.buffer.length < end) break
			packets.push(this.buffer.subarray(LENGTH_BYTES, end))
			this.buffer = this.buffer.subarray(end)
		}

		return packets
	}
}

/** Marks where each packet ends with a special byte. Used on port 3037 (OSC 1.1). */
class SlipFraming {
	constructor() {
		this.packets = []
		this.decoder = new slip.Decoder({ onMessage: (packet) => this.packets.push(Buffer.from(packet)) })
	}

	encode(packet) {
		return Buffer.from(slip.encode(packet))
	}

	/** Takes the next chunk of the stream, and returns the packets it completes. */
	decode(chunk) {
		this.decoder.decode(chunk)
		return this.packets.splice(0)
	}
}

function createFraming(useSlip) {
	return useSlip ? new SlipFraming() : new LengthPrefixFraming()
}

module.exports = { createFraming }
