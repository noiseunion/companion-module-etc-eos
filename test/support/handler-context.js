const { createRouter } = require('../../src/handlers')
const { CueTimecodes } = require('../../src/state/cue-timecodes')
const { LabelBook } = require('../../src/state/label-book')
const { StateStore } = require('../../src/state/store')
const { SubmasterLevels } = require('../../src/state/submaster-levels')
const { SubmasterTypes } = require('../../src/state/submaster-types')
const { Timers } = require('../../src/state/timers')
const { WheelBank } = require('../../src/state/wheel-bank')

/** The real handlers and state, with everything outside them faked. */
function createHandlerContext(config = {}) {
	const variables = {}
	const store = new StateStore((values) => Object.assign(variables, values))
	const client = {
		requestLabel: jest.fn(),
		requestCount: jest.fn(),
		requestByIndex: jest.fn(),
		requestCue: jest.fn(),
		createFaderBank: jest.fn(),
	}
	const getConfig = () => ({ user_id: 1, num_labels: 30, ...config })
	const onListChanged = jest.fn()
	const onMissing = jest.fn()
	const submasterTypes = new SubmasterTypes({ store })
	const context = {
		variables,
		store,
		client,
		getConfig,
		onListChanged,
		labels: new LabelBook({ client, store, getConfig, onListChanged, onMissing }),
		submasterTypes,
		timecodes: new CueTimecodes({ client, store }),
		submasterLevels: new SubmasterLevels({ client, store, isEnabled: () => Boolean(config.sub_levels) }),
		wheels: new WheelBank(),
		timers: new Timers(),
		sync: { start: jest.fn() },
		checkFeedbacks: jest.fn(),
		onChannelChanged: jest.fn(),
	}
	const router = createRouter(context)
	const receive = (address, ...values) => router.dispatch({ address, args: values.map((value) => ({ value })) })
	return { ...context, receive }
}

module.exports = { createHandlerContext }
