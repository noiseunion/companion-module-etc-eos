const FIRED_DURATION_MS = 100

/** Flags a macro as firing for a moment, since Eos only says when it starts. */
function registerMacros(router, { store, checkFeedbacks, timers }) {
	const setFired = (values) => {
		store.publish(values)
		checkFeedbacks('macroisfired')
	}

	router.on(/^\/eos\/out\/event\/macro\/(\d+)$/, ({ params: [number] }) => {
		setFired({ macro_fired: number, last_macro: number })
		timers.restart('macro', () => setFired({ macro_fired: '0' }), FIRED_DURATION_MS)
	})
}

module.exports = { registerMacros }
