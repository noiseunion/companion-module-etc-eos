const { Timers } = require('../../src/state/timers')

beforeEach(() => jest.useFakeTimers())
afterEach(() => jest.useRealTimers())

test('restarting replaces the running timer', () => {
	const [first, second] = [jest.fn(), jest.fn()]
	const timers = new Timers()
	timers.restart('a', first, 100)
	jest.advanceTimersByTime(60)
	timers.restart('a', second, 100)
	jest.advanceTimersByTime(60)
	expect(second).not.toHaveBeenCalled()
	jest.advanceTimersByTime(40)
	expect(first).not.toHaveBeenCalled()
	expect(second).toHaveBeenCalledTimes(1)
})

test('cancels every timer', () => {
	const callback = jest.fn()
	const timers = new Timers()
	timers.restart('a', callback, 100)
	timers.restart('b', callback, 100)
	timers.cancelAll()
	jest.runAllTimers()
	expect(callback).not.toHaveBeenCalled()
})
