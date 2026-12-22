const CURRENT_USER = '-1'

/** Tracks the command line of the configured user, or of every user when set to "current user". */
function registerCommandLine(router, { store, getConfig }) {
	router.on(/^\/eos\/out\/user\/(\d+)\/cmd$/, ({ params: [userId], values: [text = ''] }) => {
		const configured = String(getConfig().user_id)
		if (configured === userId || configured === CURRENT_USER) store.publish({ cmd: text })
	})
}

module.exports = { registerCommandLine }
