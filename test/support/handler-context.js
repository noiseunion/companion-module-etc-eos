const { createRouter } = require('../../src/handlers')
const { StateStore } = require('../../src/state/store')
const { Timers } = require('../../src/state/timers')
const { WheelBank } = require('../../src/state/wheel-bank')

/** The real handlers and state, with everything outside them faked. */
function createHandlerContext(config = {}) {
	const variables = {}
	const context = {
		variables,
		store: new StateStore((values) => Object.assign(variables, values)),
		wheels: new WheelBank(),
		timers: new Timers(),
		client: { requestLabel: jest.fn() },
		sync: { start: jest.fn() },
		checkFeedbacks: jest.fn(),
		onChannelChanged: jest.fn(),
		getConfig: () => ({ user_id: 1, num_labels: 30, ...config }),
	}
	const router = createRouter(context)
	const receive = (address, ...values) => router.dispatch({ address, args: values.map((value) => ({ value })) })
	return { ...context, receive }
}

module.exports = { createHandlerContext }
