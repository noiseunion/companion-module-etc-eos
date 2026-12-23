const [, addLabelsToPoll, trackAllLabels] = require('../src/upgrades')

test.each([undefined, 'abc', 0, -5])('replaces an unusable label count of %p', (count) => {
	const { updatedConfig } = addLabelsToPoll({}, { config: { num_labels: count } })
	expect(updatedConfig).toEqual({ num_labels: 30 })
})

test('leaves a usable label count alone', () => {
	expect(addLabelsToPoll({}, { config: { num_labels: 99 } }).updatedConfig).toBeNull()
})

test('copes without a config', () => {
	expect(addLabelsToPoll({}, { config: null }).updatedConfig).toBeNull()
})

test('tracks every label, since the old number meant something else', () => {
	expect(trackAllLabels({}, { config: { host: '10.0.0.1', num_labels: 99 } }).updatedConfig).toEqual({
		host: '10.0.0.1',
		num_labels: -1,
	})
	expect(trackAllLabels({}, { config: null }).updatedConfig).toBeNull()
})
