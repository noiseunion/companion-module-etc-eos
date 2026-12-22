const { getActionDefinitions } = require('../../src/definitions/actions')
const { getFeedbackDefinitions } = require('../../src/definitions/feedbacks')
const { getPresetDefinitions } = require('../../src/definitions/presets')
const { getVariableDefinitions } = require('../../src/definitions/variables')
const { StateStore } = require('../../src/state/store')

describe('feedbacks', () => {
	const store = new StateStore(() => {})
	const feedbacks = getFeedbackDefinitions(store)
	const isOn = (id, options) => feedbacks[id].callback({ options })

	test.each(['active', 'pending', 'previous'])('%s_cue matches both list and number', (type) => {
		store.set({ [`cue_${type}_list`]: '1', [`cue_${type}_num`]: '2.5' })
		expect(isOn(`${type}_cue`, { list: '1', number: '2.5' })).toBe(true)
		expect(isOn(`${type}_cue`, { list: '2', number: '2.5' })).toBe(false)
		expect(isOn(`${type}_cue`, { list: '1', number: '2' })).toBe(false)
	})

	test('macroisfired matches the firing macro', () => {
		store.set({ macro_fired: '7' })
		expect(isOn('macroisfired', { number: '7' })).toBe(true)
		expect(isOn('macroisfired', { number: '8' })).toBe(false)
	})

	test('connected matches the wanted state', () => {
		store.set({ connected: false })
		expect(isOn('connected', { connected: true })).toBe(false)
		expect(isOn('connected', { connected: false })).toBe(true)
	})
})

describe('variables', () => {
	const ids = getVariableDefinitions({ num_labels: 5 }).map(({ variableId }) => variableId)

	test('are all unique', () => {
		expect(new Set(ids).size).toBe(ids.length)
	})

	test('define as many labels as are polled', () => {
		expect(ids).toEqual(
			expect.arrayContaining([
				'group_label_5',
				'preset_label_5',
				'macro_label_5',
				'ip_label_5',
				'fp_label_5',
				'cp_label_5',
				'bp_label_5',
				'sub_label_5',
				'fx_label_5',
				'fx_label_901',
				'fx_label_918',
			]),
		)
		expect(ids).not.toContain('group_label_6')
	})
})

describe('presets', () => {
	const presets = Object.values(getPresetDefinitions(3))

	test('only use actions and feedbacks that exist', () => {
		const actions = Object.keys(getActionDefinitions())
		const feedbacks = Object.keys(getFeedbackDefinitions())
		for (const preset of presets) {
			for (const { down } of preset.steps) down.forEach(({ actionId }) => expect(actions).toContain(actionId))
			preset.feedbacks.forEach(({ feedbackId }) => expect(feedbacks).toContain(feedbackId))
		}
	})

	test('only show variables that exist', () => {
		const ids = getVariableDefinitions({ num_labels: 3 }).map(({ variableId }) => variableId)
		const shown = presets.flatMap(({ style }) => [...style.text.matchAll(/\$\(([^:]+):([^)]+)\)/g)])
		expect(shown.length).toBeGreaterThan(0)
		for (const [, module, id] of shown) {
			expect(module).toBe('etc-eos')
			expect(ids).toContain(id)
		}
	})
})
