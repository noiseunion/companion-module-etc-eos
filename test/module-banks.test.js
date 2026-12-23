jest.mock('@companion-module/base', () => ({
	...jest.requireActual('@companion-module/base'),
	InstanceBase: require('./support/fake-instance-base').FakeInstanceBase,
}))
jest.mock('../src/osc/connection', () => ({ EosConnection: require('./support/mock-console').MockConsole }))

const { EosModule } = require('../src/module')
const { MockConsole } = require('./support/mock-console')

const config = { host: '10.0.0.1', user_id: 1, use_slip: true, num_labels: -1 }

describe('banks', () => {
	let instance
	const eos = () => MockConsole.instances.at(-1)
	const defined = () => instance.variableDefinitions.map(({ variableId }) => variableId)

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

	test('gives direct selects variables, and opens them again when a show is loaded', async () => {
		const options = { bank: '1', type: 'group', count: '2', flexi: true }
		await instance.actions.ds_open.callback({ options }, { parseVariablesInString: async (text) => text })
		expect(defined()).toEqual(expect.arrayContaining(['ds_1_name', 'ds_1_page', 'ds_1_2_label', 'ds_1_2_number']))
		eos().say('/eos/out/ds/1/1', 'Jets [6.1]', '6.1')
		expect(instance.variables).toMatchObject({ ds_1_1_label: 'Jets', ds_1_1_number: '6.1', ds_1_2_label: '' })

		eos().received = []
		eos().say('/eos/out/event/show/loaded')
		const sent = eos().addresses()
		expect(sent.indexOf('/eos/ds/1/group/flexi/2')).toBeGreaterThan(sent.indexOf('/eos/reset'))
	})

	describe('submaster levels', () => {
		const banks = () =>
			eos()
				.addresses()
				.filter((address) => address.startsWith('/eos/fader'))

		test('are off by default', () => {
			expect(banks()).toEqual([])
			expect(defined()).not.toContain('sub_level_1')
		})

		test('can be turned on without reconnecting', async () => {
			await instance.configUpdated({ ...config, sub_levels: true })
			expect(MockConsole.instances).toHaveLength(1)
			expect(banks()).toEqual(['/eos/fader/99/config/100'])

			eos().say('/eos/out/get/sub/1/list/0/13', 0, 'uid', 'House Lights')
			jest.advanceTimersByTime(200)
			expect(defined()).toContain('sub_level_1')
			eos().say('/eos/fader/99/1', 0.5)
			eos().say('/eos/out/fader/99/1/name', 'S 1 House Lights')
			expect(instance.variables.sub_level_1).toBe(50)
		})

		test('are followed again after a reset, because Eos forgets the bank', async () => {
			await instance.configUpdated({ ...config, sub_levels: true })
			eos().received = []
			eos().say('/eos/out/event/show/loaded')
			const sent = eos().addresses()
			expect(sent.indexOf('/eos/fader/99/config/100')).toBeGreaterThan(sent.indexOf('/eos/reset'))
		})

		test('come with the type of each submaster, until it is deleted', async () => {
			await instance.configUpdated({ ...config, sub_levels: true })
			eos().say('/eos/out/get/sub/2/list/0/13', 0, 'uid', 'FOH', 'Inhibitive')
			jest.advanceTimersByTime(200)
			expect(defined()).toContain('sub_type_2')
			expect(instance.variables.sub_type_2).toBe('Inhibitive')

			eos().say('/eos/out/get/sub/2')
			expect(instance.variables.sub_type_2).toBe('')
			expect(instance.trackedValues()).not.toHaveProperty('sub_type_2')
		})

		test('have variables for submasters while they exist', async () => {
			await instance.configUpdated({ ...config, sub_levels: true })
			eos().say('/eos/out/get/sub/2/list/0/13', 0, 'uid', 'FOH')
			eos().say('/eos/out/get/sub/301/list/0/13', 1, 'uid', 'Specials')
			jest.advanceTimersByTime(200)
			expect(defined()).toContain('sub_level_301')
			expect(new Set(defined()).size).toBe(defined().length)
		})
	})
})
