const { parseWheel } = require('../parsers/wheel')

// Eos sends wheels one at a time without saying how many to expect, so wait for a pause before grouping them.
const SETTLE_MS = 100

/** Tracks the encoder wheels, both by parameter name and grouped into categories. */
function registerWheels(router, { store, wheels, timers }) {
	router.on(/^\/eos\/out\/active\/wheel\/(\d+)/, ({ params, values }) => {
		const number = Number(params[0])
		if (number < 1) return

		store.publish(wheels.set(number, parseWheel(values)))
		timers.restart('wheels', () => store.publish(wheels.changes()), SETTLE_MS)
	})
}

module.exports = { registerWheels }
