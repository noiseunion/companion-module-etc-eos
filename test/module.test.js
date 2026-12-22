jest.mock('@companion-module/base', () => ({
	...jest.requireActual('@companion-module/base'),
	InstanceBase: require('./support/fake-instance-base').FakeInstanceBase,
}))
jest.mock('../src/osc/connection', () => ({ EosConnection: require('./support/mock-console').MockConsole }))

const { InstanceStatus } = require('@companion-module/base')
const { EosModule } = require('../src/module')
const { MockConsole } = require('./support/mock-console')

const config = { host: '10.0.0.1', user_id: 1, use_slip: true, num_labels: 2 }

describe('EosModule', () => {
	let instance
	const eos = () => MockConsole.instances.at(-1)
	const status = () => instance.statuses.at(-1).status
	const errors = () => instance.logs.filter(({ level }) => level === 'error').map(({ message }) => message)

	beforeEach(async () => {
		jest.useFakeTimers()
		MockConsole.instances = []
		instance = new EosModule()
		await instance.init(config)
		eos().accept()
	})

	afterEach(async () => {
		await instance.destroy()
		jest.useRealTimers()
	})

	test('opens a connection using the settings', () => {
		expect(eos().options).toEqual({ host: '10.0.0.1', port: 3037, useSlip: true })
		expect(eos().open).toHaveBeenCalledTimes(1)
		expect(status()).toBe(InstanceStatus.Ok)
	})

	test('asks for everything once connected', () => {
		expect(eos().addresses()).toEqual([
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
			'/eos/get/ip',
			'/eos/get/ip',
			'/eos/get/fp',
			'/eos/get/fp',
			'/eos/get/cp',
			'/eos/get/cp',
			'/eos/get/bp',
			'/eos/get/bp',
			'/eos/get/sub',
			'/eos/get/sub',
			...Array(20).fill('/eos/get/fx'), // Two, plus the built-in ones.
		])
	})

	test('turns messages into variables', () => {
		eos().say('/eos/out/show/name', 'Christmas')
		expect(instance.variables.show_name).toBe('Christmas')
	})

	test('sends actions to the console', async () => {
		const context = { parseVariablesInString: async (value) => value }
		await instance.actions.press_key.callback({ options: { key: 'live' } }, context)
		expect(eos().addresses().at(-1)).toBe('/eos/key/live')
	})

	test('clears the encoders when the channel changes', () => {
		eos().say('/eos/out/active/wheel/1', 'Pan [10]', 2, 10)
		jest.advanceTimersByTime(100)
		expect(instance.variables).toMatchObject({ cat2_wheel_count: 1, enc_pan_stringval: '10' })

		eos().say('/eos/out/active/chan', '51')
		expect(instance.variables).toMatchObject({ cat2_wheel_count: '', enc_pan_stringval: '' })
	})

	test('does not request labels again when the channel changes', () => {
		eos().received = []
		eos().say('/eos/out/active/chan', '51')
		expect(eos().addresses()).toEqual(['/eos/reset', '/eos/user', '/eos/subscribe', '/eos/get/version'])
	})

	test('requests labels again when a show is loaded', () => {
		eos().received = []
		eos().say('/eos/out/event/show/loaded')
		expect(eos().received).toContainEqual({ address: '/eos/get/cp', args: [{ type: 'i', value: 2 }] })
	})

	test('keeps known values when only the label count changes', async () => {
		eos().say('/eos/out/show/name', 'Christmas')
		await instance.configUpdated({ ...config, num_labels: 3 })
		expect(instance.variables).toMatchObject({ show_name: 'Christmas', group_label_3: '' })
		expect(MockConsole.instances).toHaveLength(1)
	})

	test('does nothing when the settings are unchanged', async () => {
		const sent = eos().received.length
		await instance.configUpdated({ ...config })
		expect(eos().received).toHaveLength(sent)
		expect(MockConsole.instances).toHaveLength(1)
	})

	test('reconnects when a connection setting changes', async () => {
		const first = eos()
		await instance.configUpdated({ ...config, user_id: 2 })
		expect(first.close).toHaveBeenCalled()
		expect(MockConsole.instances).toHaveLength(2)

		eos().accept()
		expect(eos().received).toContainEqual({ address: '/eos/user', args: [{ type: 'i', value: 2 }] })
	})

	test('survives a message it cannot handle', () => {
		jest.spyOn(instance.router, 'dispatch').mockImplementationOnce(() => {
			throw new Error('boom')
		})
		eos().say('/eos/out/show/name', 'Bad')
		eos().say('/eos/out/show/name', 'Good')
		expect(errors()).toEqual(['Could not handle /eos/out/show/name: boom'])
		expect(instance.variables.show_name).toBe('Good')
	})

	test('logs connection errors, but only while connected', () => {
		eos().emit('error', new Error('broken'))
		eos().drop()
		eos().emit('error', new Error('still down'))
		expect(errors()).toEqual(['Error: broken'])
	})

	test('reports losing the console', () => {
		eos().drop()
		expect(status()).toBe(InstanceStatus.Disconnected)
		expect(instance.checkedFeedbacks.at(-1)).toBe('connected')
	})

	test('asks for an address when there is none', async () => {
		await instance.configUpdated({ ...config, host: '' })
		expect(status()).toBe(InstanceStatus.BadConfig)
		expect(MockConsole.instances).toHaveLength(1)
		expect(() => instance.client.pressKey('live')).not.toThrow()
	})

	test('offers its settings', () => {
		expect(instance.getConfigFields()).toHaveLength(4)
	})
})
