const { combineRgb } = require('@companion-module/base')

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)

/** A white-on-black button. `press` is the action to run, if any. */
function buttonPreset({ category, name, text, size = '14', style = {}, press, feedbacks = [] }) {
	return {
		type: 'button',
		category,
		name,
		style: { text, size, color: WHITE, bgcolor: BLACK, ...style },
		steps: press ? [{ down: [press], up: [] }] : [],
		feedbacks,
	}
}

module.exports = { buttonPreset, WHITE }
