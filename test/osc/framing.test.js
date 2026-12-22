const { createFraming } = require('../../src/osc/framing')

// Includes the bytes that SLIP has to escape.
const packets = [Buffer.from([1, 2, 3, 4]), Buffer.from([0xc0, 0xdb, 0, 7]), Buffer.from([9])]

describe.each([
	['length-prefixed', false],
	['SLIP', true],
])('%s framing', (_name, useSlip) => {
	const stream = Buffer.concat(packets.map((packet) => createFraming(useSlip).encode(packet)))

	test('finds several packets in one chunk', () => {
		expect(createFraming(useSlip).decode(stream)).toEqual(packets)
	})

	test('finds packets split across chunks', () => {
		const framing = createFraming(useSlip)
		const found = [...stream].flatMap((byte) => framing.decode(Buffer.from([byte])))
		expect(found).toEqual(packets)
	})
})

test('puts the length in front', () => {
	expect(createFraming(false).encode(Buffer.from([5, 6]))).toEqual(Buffer.from([0, 0, 0, 2, 5, 6]))
})

test('SLIP puts a marker on each side', () => {
	expect(createFraming(true).encode(Buffer.from([5, 6]))).toEqual(Buffer.from([0xc0, 5, 6, 0xc0]))
})
