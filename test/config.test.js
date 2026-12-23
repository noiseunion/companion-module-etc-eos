const { eosPort, getConfigFields, labelsToPoll, requiresReconnect } = require('../src/config')

describe('labelsToPoll', () => {
	test.each([
		[{ num_labels: 12 }, 12],
		[{ num_labels: '7' }, 7],
		[{ num_labels: 7.9 }, 7],
		[{ num_labels: 0 }, 30],
		[{ num_labels: -1 }, 30],
		[{ num_labels: 'abc' }, 30],
		[{}, 30],
		[undefined, 30],
	])('reads %j as %i', (config, expected) => {
		expect(labelsToPoll(config)).toBe(expected)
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
