const { cuePresets } = require('./cues')
const { macroPresets } = require('./macros')
const { statusPresets } = require('./status')

/** @param labelCount  How many macros to offer buttons for. */
function getPresetDefinitions(labelCount) {
	return { ...cuePresets(), ...statusPresets(), ...macroPresets(labelCount) }
}

module.exports = { getPresetDefinitions }
