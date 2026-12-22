const { LABEL_TYPES, OFTEN_UNNAMED_TYPES } = require('../constants')
const { labelNumbers, range } = require('../state/label-numbers')

const TYPES = LABEL_TYPES.join('|')

// A space lets buttons tell an unnamed target from one that doesn't exist.
const UNNAMED = ' '

/** Tracks the labels of groups, presets, macros, palettes, submasters and effects. */
function registerLabels(router, { store, client, getConfig }) {
	const setLabel = (type, number, label) => store.publish({ [`${type}_label_${number}`]: label })

	router.on(
		new RegExp(`^/eos/out/get/(${TYPES})/([\\d.]+)/list/[\\d.]+/[\\d.]+$`),
		({ params: [type, number], values }) => {
			const unnamed = OFTEN_UNNAMED_TYPES.includes(type) ? UNNAMED : ''
			setLabel(type, number, values[2] || unnamed)
		},
	)

	// Eos answers without a list when the target doesn't exist.
	router.on(new RegExp(`^/eos/out/get/(${TYPES})/([\\d.]+)$`), ({ params: [type, number] }) =>
		setLabel(type, number, ''),
	)

	router.on(new RegExp(`^/eos/out/notify/(${TYPES})/list/[\\d.]+/[\\d.]+$`), ({ params: [type], values }) => {
		// The first value is a sequence number. The rest are the targets that changed.
		const followed = new Set(labelNumbers(type, getConfig()))
		for (const number of changedTargets(values.slice(1))) {
			if (followed.has(number)) client.requestLabel(type, number)
		}
	})
}

/** Expands changed targets, which arrive as numbers or as ranges such as "3-5". Part-numbered targets are skipped. */
function changedTargets(values) {
	return values.flatMap((value) => {
		const [first, last = first] = String(value).split('-').map(Number)
		if (!Number.isInteger(first) || !Number.isInteger(last)) return []
		return range(first, last)
	})
}

module.exports = { registerLabels, changedTargets }
