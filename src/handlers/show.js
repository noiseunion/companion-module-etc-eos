/** Tracks the show and software version, and starts over when a different show is loaded. */
function registerShow(router, { store, sync }) {
	router.on('/eos/out/show/name', ({ values: [name] }) => {
		if (typeof name === 'string') store.publish({ show_name: name })
	})

	router.on('/eos/out/get/version', ({ values: [version, fixtureLibrary = '', gelSwatch = ''] }) => {
		if (typeof version !== 'string') return
		store.publish({ eos_version: version, fixture_library_version: fixtureLibrary, gel_swatch_type: gelSwatch })
	})

	router.on('/eos/out/event/show/loaded', () => sync.start())
	router.on('/eos/out/event/show/cleared', () => sync.start())
}

module.exports = { registerShow }
