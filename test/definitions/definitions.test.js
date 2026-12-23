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
	const idsFor = (config, targets) => getVariableDefinitions(config, targets, []).map(({ variableId }) => variableId)

	test('are all unique', () => {
		const ids = idsFor({ sub_levels: true }, [{ type: 'sub', number: '1' }])
		expect(new Set(ids).size).toBe(ids.length)
	})

	test('only include labels for what is in the show', () => {
		const labels = idsFor({}, [
			{ type: 'group', number: '7.5' },
			{ type: 'fx', number: '901' },
		]).filter((id) => /^[a-z]+_label_[\d.]+$/.test(id) && !id.startsWith('softkey'))
		expect(labels).toEqual(['group_label_7.5', 'fx_label_901'])
	})
})

describe('presets', () => {
	const presets = Object.values(getPresetDefinitions(['1', '20']))

	test('only use actions and feedbacks that exist', () => {
		const actions = Object.keys(getActionDefinitions())
		const feedbacks = Object.keys(getFeedbackDefinitions())
		for (const preset of presets) {
			for (const { down } of preset.steps) down.forEach(({ actionId }) => expect(actions).toContain(actionId))
			preset.feedbacks.forEach(({ feedbackId }) => expect(feedbacks).toContain(feedbackId))
		}
	})

	test('only show variables that exist', () => {
		const targets = ['1', '20'].map((number) => ({ type: 'macro', number }))
		const ids = getVariableDefinitions({}, targets, []).map(({ variableId }) => variableId)
		const shown = presets.flatMap(({ style }) => [...style.text.matchAll(/\$\(([^:]+):([^)]+)\)/g)])
		expect(shown.length).toBeGreaterThan(0)
		for (const [, module, id] of shown) {
			expect(module).toBe('etc-eos')
			expect(ids).toContain(id)
		}
	})
})
