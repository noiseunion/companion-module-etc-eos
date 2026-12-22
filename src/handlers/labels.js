const { LABEL_TYPES } = require('../constants')
const { labelsToPoll } = require('../config')

const TYPES = LABEL_TYPES.join('|')

/** Tracks the labels of groups, presets and macros. */
function registerLabels(router, { store, client, getConfig }) {
	const setLabel = (type, number, label) => store.publish({ [`${type}_label_${number}`]: label })

	router.on(new RegExp(`^/eos/out/get/(${TYPES})/([\\d.]+)/list/[\\d.]+/[\\d.]+$`), ({ params, values }) => {
		setLabel(...params, values[2] || '')
	})

	// Eos answers without a list when the target doesn't exist.
	router.on(new RegExp(`^/eos/out/get/(${TYPES})/([\\d.]+)$`), ({ params: [type, number] }) =>
		setLabel(type, number, ''),
	)

	router.on(new RegExp(`^/eos/out/notify/(${TYPES})/list/[\\d.]+/[\\d.]+$`), ({ params: [type], values }) => {
		// The first value is a sequence number. The rest are the targets that changed.
		for (const number of changedTargets(values.slice(1))) {
			if (number <= labelsToPoll(getConfig())) client.requestLabel(type, number)
		}
	})
}

/** Expands changed targets, which arrive as numbers or as ranges such as "3-5". Part-numbered targets are skipped. */
function changedTargets(values) {
	return values.flatMap((value) => {
		const [first, last = first] = String(value).split('-').map(Number)
		if (!Number.isInteger(first) || !Number.isInteger(last)) return []
		return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => first + index)
	})
}

module.exports = { registerLabels, changedTargets }
