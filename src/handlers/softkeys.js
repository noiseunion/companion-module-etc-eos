/** Tracks what each soft key currently does. */
function registerSoftkeys(router, { store }) {
	router.on(/^\/eos\/out\/softkey\/(\d+)$/, ({ params: [number], values: [label] }) => {
		if (typeof label === 'string') store.publish({ [`softkey_label_${number}`]: label })
	})
}

module.exports = { registerSoftkeys }
