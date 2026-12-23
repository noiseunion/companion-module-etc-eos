const { LABEL_TYPES } = require('../constants')

const TYPES = LABEL_TYPES.join('|')

const isSingleTarget = (value) => /^[\d.]+$/.test(String(value))

/** Tracks the labels of groups, presets, macros, palettes, submasters and effects. */
function registerLabels(router, { client, labels, submasterTypes }) {
	router.on(new RegExp(`^/eos/out/get/(${TYPES})/count$`), ({ params: [type], values: [count] }) =>
		labels.counted(type, count),
	)

	router.on(
		new RegExp(`^/eos/out/get/(${TYPES})/([\\d.]+)/list/[\\d.]+/[\\d.]+$`),
		({ params: [type, number], values: [, , label, submasterType] }) => {
			labels.found(type, number, label)
			if (type === 'sub') submasterTypes.found(number, submasterType)
		},
	)

	// Eos answers without a list when the target doesn't exist.
	router.on(new RegExp(`^/eos/out/get/(${TYPES})/([\\d.]+)$`), ({ params: [type, number] }) =>
		labels.missing(type, number),
	)

	router.on(new RegExp(`^/eos/out/notify/(${TYPES})/list/[\\d.]+/[\\d.]+$`), ({ params: [type], values }) => {
		// The first value is a sequence number. The rest are the targets that changed.
		const changed = values.slice(1)
		// A range such as "3-5" may include decimals, so look at the whole list again.
		if (labels.isLimited() || !changed.every(isSingleTarget)) labels.survey(type)
		else changed.forEach((number) => client.requestLabel(type, number))
	})
}

module.exports = { registerLabels }
