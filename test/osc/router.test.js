const { MessageRouter } = require('../../src/osc/router')

test('matches exact addresses, and passes on bare values', () => {
	const handler = jest.fn()
	const router = new MessageRouter().on('/a/b', handler)

	expect(router.dispatch({ address: '/a/b', args: [{ type: 'i', value: 5 }] })).toBe(true)
	expect(handler).toHaveBeenCalledWith({ address: '/a/b', params: [], values: [5] })
	expect(router.dispatch({ address: '/a/b/c' })).toBe(false)
})

test('passes captures as params', () => {
	const handler = jest.fn()
	new MessageRouter().on(/^\/cue\/(\d+)\/(\d+)$/, handler).dispatch({ address: '/cue/1/20' })
	expect(handler).toHaveBeenCalledWith(expect.objectContaining({ params: ['1', '20'] }))
})

test('stops at the first match', () => {
	const [first, second] = [jest.fn(), jest.fn()]
	new MessageRouter().on(/^\/a/, first).on('/a', second).dispatch({ address: '/a' })
	expect(first).toHaveBeenCalled()
	expect(second).not.toHaveBeenCalled()
})
