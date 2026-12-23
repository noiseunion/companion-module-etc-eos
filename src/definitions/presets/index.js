const { cuePresets } = require('./cues')
const { macroPresets } = require('./macros')
const { statusPresets } = require('./status')

/** @param macros  The numbers of the macros in the show. */
function getPresetDefinitions(macros = []) {
	return { ...cuePresets(), ...statusPresets(), ...macroPresets(macros) }
}

module.exports = { getPresetDefinitions }
