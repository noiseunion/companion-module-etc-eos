const NO_CHANNEL = '0'

/** Watches for a different channel being selected, since that changes which encoders apply. */
function registerChannel(router, { onChannelChanged }) {
	let current

	router.on('/eos/out/active/chan', ({ values: [text = ''] }) => {
		const channel = text.match(/^\d+/)?.[0] ?? NO_CHANNEL
		if (channel !== current) {
			current = channel
			onChannelChanged(channel)
		}
	})
}

module.exports = { registerChannel }
