const { EosConnection } = require('../../src/osc/connection')
const { FakeEos } = require('../support/fake-eos')
const { waitFor } = require('../support/wait-for')

describe.each([
	['SLIP', true],
	['length-prefixed', false],
])('EosConnection over %s framing', (_name, useSlip) => {
	let eos, connection

	beforeEach(async () => {
		eos = new FakeEos({ useSlip })
		await eos.start()
		connection = new EosConnection({ host: '127.0.0.1', port: eos.port, useSlip, reconnectInterval: 20 })
	})

	afterEach(async () => {
		connection.close()
		await eos.stop()
	})

	test('sends and receives messages', async () => {
		const received = []
		connection.on('message', (message) => received.push(message))
		connection.on('connect', () => connection.send('/eos/ping', [{ type: 'i', value: 7 }]))
		connection.open()

		expect(await eos.waitForMessage('/eos/ping')).toMatchObject({ args: [{ type: 'i', value: 7 }] })
		eos.say('/eos/out/ping', { type: 's', value: 'hello' })
		await waitFor(() => received.length === 1)
		expect(received[0]).toMatchObject({ address: '/eos/out/ping', args: [{ type: 's', value: 'hello' }] })
	})

	test('unpacks bundles, and carries on after a bad packet', async () => {
		const received = []
		const errors = []
		connection.on('message', ({ address }) => received.push(address))
		connection.on('error', (error) => errors.push(error))
		connection.open()
		await waitFor(() => eos.connections === 1)

		eos.sendRaw(Buffer.from('not osc'))
		eos.sendPacket({
			timeTag: { raw: [0, 1] },
			packets: [
				{ address: '/a', args: [] },
				{ address: '/b', args: [] },
			],
		})
		await waitFor(() => received.length === 2)
		expect(received).toEqual(['/a', '/b'])
		expect(errors).toHaveLength(1)
	})

	test('drops messages sent while disconnected', () => {
		expect(() => connection.send('/eos/ping')).not.toThrow()
	})

	test('reconnects after losing the console', async () => {
		const events = []
		connection.on('connect', () => events.push('connect'))
		connection.on('disconnect', () => events.push('disconnect'))
		connection.open()

		await waitFor(() => events.length === 1 && eos.connections === 1)
		eos.dropConnection()
		await waitFor(() => eos.connections === 2 && events.length === 3)
		expect(events).toEqual(['connect', 'disconnect', 'connect'])
	})

	test('stays quiet after closing', async () => {
		const disconnected = jest.fn()
		connection.on('disconnect', disconnected)
		connection.open()
		await waitFor(() => eos.connections === 1)

		connection.close()
		await new Promise((resolve) => setTimeout(resolve, 60))
		expect(disconnected).not.toHaveBeenCalled()
		expect(eos.connections).toBe(1)
	})
})
