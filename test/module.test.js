jest.mock('@companion-module/base', () => ({
	...jest.requireActual('@companion-module/base'),
	InstanceBase: require('./support/fake-instance-base').FakeInstanceBase,
}))
jest.mock('../src/osc/connection', () => ({ EosConnection: require('./support/mock-console').MockConsole }))

const { InstanceStatus } = require('@companion-module/base')
const { EosModule } = require('../src/module')
const { MockConsole } = require('./support/mock-console')

const config = { host: '10.0.0.1', user_id: 1, use_slip: true, num_labels: -1 }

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
			...['group', 'preset', 'macro', 'ip', 'fp', 'cp', 'bp', 'sub', 'fx'].map((type) => `/eos/get/${type}/count`),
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

	test('understands encoders from Eos 2', () => {
		eos().say('/eos/out/active/wheel/1', 'Intens  [100]', 1)
		eos().say('/eos/out/active/wheel/2', 'Pan  [10]', 2)
		jest.advanceTimersByTime(100)
		expect(instance.variables).toMatchObject({
			cat1_wheel_1_label: 'Intens',
			cat2_wheel_1_label: 'Pan',
			enc_pan_floatval: '10.000',
		})
	})

	test('sends nothing when a channel is selected, since Eos sends the changes itself', () => {
		eos().received = []
		eos().say('/eos/out/active/chan', '51  [74] 1st Electric Rogue @ 136')
		eos().say('/eos/out/active/wheel/1', 'Pan  [10]', 2, 10)
		jest.advanceTimersByTime(100)
		expect(eos().received).toEqual([])
		expect(instance.variables).toMatchObject({ cat2_wheel_count: 1, enc_pan_stringval: '10' })
	})

	test('clears the encoders when starting over', () => {
		eos().say('/eos/out/active/wheel/1', 'Pan  [10]', 2, 10)
		jest.advanceTimersByTime(100)
		eos().say('/eos/out/event/show/loaded')
		expect(instance.variables).toMatchObject({ cat2_wheel_count: 0, cat2_wheel_1_label: '', enc_pan_stringval: '' })
	})

	test('requests labels again when a show is loaded', () => {
		eos().received = []
		eos().say('/eos/out/event/show/loaded')
		expect(eos().addresses()).toContain('/eos/get/cp/count')
	})

	test('gives targets a variable while they exist', () => {
		const defined = () => instance.variableDefinitions.map(({ variableId }) => variableId)
		eos().say('/eos/out/get/group/2/list/0/5', 0, 'uid', 'Front')
		eos().say('/eos/out/get/group/7.5/list/0/5', 1, 'uid', 'Specials')
		instance.variables = {} // Companion forgets values for variables it doesn't know.
		jest.advanceTimersByTime(200)
		expect(defined()).toContain('group_label_7.5')
		expect(new Set(defined()).size).toBe(defined().length)
		expect(instance.variables).toEqual({ group_label_2: 'Front', 'group_label_7.5': 'Specials' })

		eos().say('/eos/out/get/group/7.5')
		jest.advanceTimersByTime(200)
		expect(defined()).not.toContain('group_label_7.5')
	})

	test('offers a button for each macro in the show', () => {
		const macros = () => Object.keys(instance.presets).filter((id) => /^macro_[\d.]+$/.test(id))
		expect(macros()).toEqual([])
		eos().say('/eos/out/get/macro/12/list/0/5', 0, 'uid', 'House to half')
		jest.advanceTimersByTime(200)
		expect(macros()).toEqual(['macro_12'])
	})

	test('keeps known values when only the label limit changes', async () => {
		eos().say('/eos/out/show/name', 'Christmas')
		await instance.configUpdated({ ...config, num_labels: 3 })
		expect(instance.variables).toMatchObject({ show_name: 'Christmas' })
		expect(MockConsole.instances).toHaveLength(1)
	})

	test('waits for the console before asking for labels again', async () => {
		eos().drop()
		eos().received = []
		await instance.configUpdated({ ...config, num_labels: 3 })
		expect(eos().received).toEqual([])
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

	test('reports losing the console, but not each failed attempt to reconnect', () => {
		eos().drop()
		expect(status()).toBe(InstanceStatus.Disconnected)
		expect(instance.checkedFeedbacks.at(-1)).toBe('connected')

		instance.checkedFeedbacks = []
		eos().drop()
		expect(instance.checkedFeedbacks).toEqual([])
	})

	test.each(['', 'eos/ping'])('explains why it did not send to "%s"', (address) => {
		eos().received = []
		instance.send(address)
		expect(eos().received).toEqual([])
		expect(instance.logs.at(-1)).toMatchObject({ level: 'warn' })
	})

	test('asks for an address when there is none', async () => {
		await instance.configUpdated({ ...config, host: '' })
		expect(status()).toBe(InstanceStatus.BadConfig)
		expect(MockConsole.instances).toHaveLength(1)
		expect(() => instance.client.pressKey('live')).not.toThrow()
	})

	test('offers its settings', () => {
		expect(instance.getConfigFields()).toHaveLength(5)
	})
})
