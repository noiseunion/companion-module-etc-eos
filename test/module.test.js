jest.mock('@companion-module/base', () => ({
	...jest.requireActual('@companion-module/base'),
	InstanceBase: require('./support/fake-instance-base').FakeInstanceBase,
}))
jest.mock('../src/config', () => ({ ...jest.requireActual('../src/config'), eosPort: jest.fn() }))

const { InstanceStatus } = require('@companion-module/base')
const { eosPort } = require('../src/config')
const { EosModule } = require('../src/module')
const { FakeEos } = require('./support/fake-eos')
const { waitFor } = require('./support/wait-for')

const text = (value) => ({ type: 's', value })
const config = { host: '127.0.0.1', user_id: 1, use_slip: true, num_labels: 2 }

describe('EosModule, connected to a console', () => {
	let eos, instance
	const connected = () => instance.store.get('connected') === true
	const allLabelsRequested = () => eos.addresses().filter((address) => address === '/eos/get/macro').length === 2

	beforeEach(async () => {
		eos = new FakeEos()
		await eos.start()
		eosPort.mockReturnValue(eos.port)
		instance = new EosModule()
		instance.config = config
	})

	afterEach(async () => {
		await instance.destroy()
		await eos.stop()
		jest.restoreAllMocks()
	})

	const start = async () => {
		await instance.init(config)
		await waitFor(() => connected() && allLabelsRequested())
	}

	test('asks for everything once connected', async () => {
		await start()
		expect(eos.addresses()).toEqual([
			'/eos/reset',
			'/eos/user',
			'/eos/subscribe',
			'/eos/get/version',
			'/eos/get/group',
			'/eos/get/group',
			'/eos/get/preset',
			'/eos/get/preset',
			'/eos/get/macro',
			'/eos/get/macro',
		])
		expect(instance.statuses.at(-1).status).toBe(InstanceStatus.Ok)
	})

	test('turns messages into variables', async () => {
		await start()
		eos.say('/eos/out/show/name', text('Christmas'))
		await waitFor(() => instance.variables.show_name === 'Christmas')
	})

	test('sends actions to the console', async () => {
		await start()
		await instance.actions.press_key.callback(
			{ options: { key: 'live' } },
			{ parseVariablesInString: async (value) => value },
		)
		await eos.waitForMessage('/eos/key/live')
	})

	test('clears the encoders when the channel changes', async () => {
		await start()
		eos.say('/eos/out/active/wheel/1', text('Pan [10]'), { type: 'i', value: 2 }, { type: 'f', value: 10 })
		await waitFor(() => instance.variables.cat2_wheel_count === 1)
		eos.say('/eos/out/active/chan', text('51'))
		await waitFor(() => instance.variables.cat2_wheel_count === '')
		expect(instance.variables.enc_pan_stringval).toBe('')
	})

	test('keeps known values when only the label count changes', async () => {
		await start()
		eos.say('/eos/out/show/name', text('Christmas'))
		await waitFor(() => instance.variables.show_name === 'Christmas')

		await instance.configUpdated({ ...config, num_labels: 3 })
		expect(instance.variables.show_name).toBe('Christmas')
		expect(instance.variables).toHaveProperty('group_label_3', '')
		expect(eos.connections).toBe(1)
	})

	test('reconnects when a connection setting changes', async () => {
		await start()
		await instance.configUpdated({ ...config, user_id: 2 })
		await waitFor(() => eos.connections === 2 && connected())
	})

	test('survives a message it cannot handle', async () => {
		await start()
		jest.spyOn(instance.router, 'dispatch').mockImplementationOnce(() => {
			throw new Error('boom')
		})
		eos.say('/eos/out/show/name', text('Bad'))
		await waitFor(() => instance.logs.some(({ level }) => level === 'error'))
		eos.say('/eos/out/show/name', text('Good'))
		await waitFor(() => instance.variables.show_name === 'Good')
	})

	test('logs connection errors, but only while connected', async () => {
		await start()
		instance.connection.emit('error', new Error('broken'))
		instance.setConnected(false)
		instance.connection.emit('error', new Error('still down'))
		const errors = instance.logs.filter(({ level }) => level === 'error').map(({ message }) => message)
		expect(errors).toEqual(['Error: broken'])
	})

	test('reports losing the console', async () => {
		await start()
		eos.dropConnection()
		await waitFor(() => instance.statuses.at(-1).status === InstanceStatus.Disconnected)
		expect(instance.checkedFeedbacks.at(-1)).toBe('connected')
	})
})

test('asks for an address when there is none', async () => {
	const instance = new EosModule()
	await instance.init({ ...config, host: '' })
	expect(instance.statuses.at(-1).status).toBe(InstanceStatus.BadConfig)
	expect(() => instance.client.pressKey('live')).not.toThrow()
	expect(instance.getConfigFields()).toHaveLength(4)
	await instance.destroy()
})
