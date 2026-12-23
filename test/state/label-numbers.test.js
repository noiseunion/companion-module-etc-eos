const { builtInNumbers, labelNumbers } = require('../../src/state/label-numbers')

test('counts up to the setting', () => {
	expect(labelNumbers('sub', { num_labels: 3 })).toEqual([1, 2, 3])
})

test('adds the built-in effects', () => {
	const numbers = labelNumbers('fx', { num_labels: 2 })
	expect(numbers.slice(0, 3)).toEqual([1, 2, 901])
	expect(numbers.at(-1)).toBe(918)
})

test.each([905, 1000])('never repeats a number when polling %i', (num_labels) => {
	const numbers = labelNumbers('fx', { num_labels })
	expect(new Set(numbers).size).toBe(numbers.length)
	expect(numbers).toHaveLength(Math.max(num_labels, 918))
})

test('only effects come with Eos', () => {
	expect(builtInNumbers('fx')).toHaveLength(18)
	expect(builtInNumbers('group')).toEqual([])
})
