const { eosPort, getConfigFields, labelLimit, requiresReconnect } = require('../src/config')

describe('labelLimit', () => {
	test.each([
		[{ num_labels: 12 }, 12],
		[{ num_labels: '7' }, 7],
		[{ num_labels: 7.9 }, 7],
		[{ num_labels: 0 }, 0],
		[{ num_labels: -1 }, Infinity],
		[{ num_labels: 'abc' }, Infinity],
		[{ num_labels: null }, Infinity],
		[{}, Infinity],
		[undefined, Infinity],
	])('reads %j as %d', (config, expected) => {
		expect(labelLimit(config)).toBe(expected)
	})
})

test('uses the port that matches the framing', () => {
	expect(eosPort({ use_slip: false })).toBe(3032)
	expect(eosPort({ use_slip: true })).toBe(3037)
})

test('only reconnects when a connection setting changes', () => {
	const config = { host: '10.0.0.1', user_id: 1, use_slip: true, num_labels: 30 }
	expect(requiresReconnect(config, { ...config, num_labels: 99 })).toBe(false)
	expect(requiresReconnect(config, { ...config, host: '10.0.0.2' })).toBe(true)
	expect(requiresReconnect(config, { ...config, user_id: 2 })).toBe(true)
	expect(requiresReconnect(config, { ...config, use_slip: false })).toBe(true)
})

test('offers each setting', () => {
	expect(getConfigFields().map(({ id }) => id)).toEqual(['host', 'user_id', 'use_slip', 'num_labels', 'sub_levels'])
})
