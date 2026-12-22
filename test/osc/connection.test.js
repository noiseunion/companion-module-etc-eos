jest.mock('node:net', () => ({ Socket: jest.fn() }))

const net = require('node:net')
const osc = require('osc')
const { EosConnection } = require('../../src/osc/connection')
const { createFraming } = require('../../src/osc/framing')
const { MockSocket } = require('../support/mock-socket')

const OSC_OPTIONS = { metadata: true }

describe.each([
	['SLIP', true],
	['length-prefixed', false],
])('EosConnection with %s framing', (_name, useSlip) => {
	let socket, connection, received, errors

	const encode = (packet) => createFraming(useSlip).encode(Buffer.from(osc.writePacket(packet, OSC_OPTIONS)))
	const decode = (bytes) => osc.readPacket(createFraming(useSlip).decode(bytes)[0], OSC_OPTIONS)

	beforeEach(() => {
		jest.useFakeTimers()
		socket = new MockSocket()
		net.Socket.mockImplementation(() => socket)
		connection = new EosConnection({ host: '10.0.0.1', port: 3037, useSlip })

		received = []
		errors = []
		connection.on('message', ({ address }) => received.push(address))
		connection.on('error', (error) => errors.push(error.message))
		connection.open()
	})

	afterEach(() => {
		connection.close()
		jest.useRealTimers()
	})

	test('connects to the console', () => {
		expect(socket.connect).toHaveBeenCalledWith(3037, '10.0.0.1')
	})

	test('sends messages', () => {
		socket.accept()
		connection.send('/eos/ping', [{ type: 'i', value: 7 }])
		connection.send('/eos/reset')
		expect(socket.written.map(decode)).toMatchObject([
			{ address: '/eos/ping', args: [{ type: 'i', value: 7 }] },
			{ address: '/eos/reset', args: [] },
		])
	})

	test('receives messages, even in pieces', () => {
		socket.accept()
		const bytes = encode({ address: '/eos/out/ping', args: [] })
		socket.emit('data', bytes.subarray(0, 5))
		expect(received).toEqual([])
		socket.emit('data', bytes.subarray(5))
		expect(received).toEqual(['/eos/out/ping'])
	})

	test('unpacks bundles', () => {
		socket.accept()
		const packets = ['/a', '/b'].map((address) => ({ address, args: [] }))
		socket.emit('data', encode({ timeTag: { raw: [0, 1] }, packets }))
		expect(received).toEqual(['/a', '/b'])
	})

	test('carries on after a bad packet', () => {
		socket.accept()
		socket.emit('data', createFraming(useSlip).encode(Buffer.from('not osc')))
		socket.emit('data', encode({ address: '/good', args: [] }))
		expect(errors).toHaveLength(1)
		expect(received).toEqual(['/good'])
	})

	test('forgets a partial packet when the connection drops', () => {
		const bytes = encode({ address: '/good', args: [] })
		socket.accept()
		socket.emit('data', bytes.subarray(0, 5))
		socket.drop()
		socket.accept()
		socket.emit('data', bytes)
		expect(received).toEqual(['/good'])
	})

	test('drops messages sent while disconnected', () => {
		connection.send('/eos/ping')
		socket.accept()
		socket.drop()
		connection.send('/eos/ping')
		expect(socket.written).toEqual([])
	})

	test('reports connecting, disconnecting and errors', () => {
		const events = []
		connection.on('connect', () => events.push('connect'))
		connection.on('disconnect', () => events.push('disconnect'))
		socket.accept()
		socket.emit('error', new Error('broken'))
		socket.drop()
		expect(events).toEqual(['connect', 'disconnect'])
		expect(errors).toEqual(['broken'])
	})

	test('retries every five seconds, but only while disconnected', () => {
		socket.accept()
		jest.advanceTimersByTime(20000)
		expect(socket.connect).toHaveBeenCalledTimes(1)

		socket.drop()
		jest.advanceTimersByTime(5000)
		expect(socket.connect).toHaveBeenCalledTimes(2)
		jest.advanceTimersByTime(5000)
		expect(socket.connect).toHaveBeenCalledTimes(2) // Still opening.
	})

	test('stays quiet after closing', () => {
		const disconnected = jest.fn()
		connection.on('disconnect', disconnected)
		socket.accept()
		connection.close()
		socket.drop()
		socket.emit('error', new Error('late'))
		jest.advanceTimersByTime(20000)

		expect(socket.destroy).toHaveBeenCalled()
		expect(disconnected).not.toHaveBeenCalled()
		expect(errors).toEqual([])
		expect(socket.connect).toHaveBeenCalledTimes(1)
	})
})
