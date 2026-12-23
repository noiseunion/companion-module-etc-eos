const { NUM_SOFTKEYS, WHEEL_CATEGORIES, WHEELS_PER_CATEGORY } = require('../constants')
const { variableId: directSelectId } = require('../state/direct-selects')
const { variableId: labelId } = require('../state/label-book')
const { variableId: submasterLevelId } = require('../state/submaster-levels')
const { variableId: submasterTypeId } = require('../state/submaster-types')
const { WHEEL_PARAMETERS } = require('./wheel-parameters')

const variable = (variableId, name) => ({ variableId, name })
const numbersTo = (count) => Array.from({ length: count }, (_, index) => index + 1)

const CUE_VARIABLES = ['active', 'pending', 'previous'].flatMap((type) => [
	variable(`cue_${type}_list`, `The ${type} cue list number`),
	variable(`cue_${type}_num`, `The ${type} cue number`),
	variable(`cue_${type}_label`, `The ${type} cue label`),
	variable(`cue_${type}_duration`, `The ${type} cue duration in seconds`),
	variable(`cue_${type}_timecode`, `The ${type} cue timecode`),
	...(type === 'active' ? [variable('cue_active_intensity', 'The active cue intensity percent')] : []),
])

const CONSOLE_VARIABLES = [
	variable('cmd', 'The current command line output for the user'),
	variable('show_name', 'The name of the show'),
	variable('eos_version', 'The Eos software version'),
	variable('fixture_library_version', 'The fixture library version'),
	variable('gel_swatch_type', 'The gel swatch type'),
	variable('hue', 'Current hue value'),
	variable('saturation', 'Current saturation value'),
	variable('macro_fired', 'Currently firing macro ID'),
	variable('last_macro', 'Last macro that was fired'),
]

const PARAMETER_VARIABLES = Object.entries(WHEEL_PARAMETERS).flatMap(([label, id]) => [
	variable(`${id}_stringval`, `Encoder: ${label} (string)`),
	variable(`${id}_floatval`, `Encoder: ${label} (float)`),
])

const CATEGORY_VARIABLES = WHEEL_CATEGORIES.flatMap((category) => [
	variable(`cat${category}_wheel_count`, `Count of encoders in category ${category}`),
	...numbersTo(WHEELS_PER_CATEGORY).flatMap((wheel) => {
		const id = `cat${category}_wheel_${wheel}`
		const name = `Encoders category ${category} Wheel ${wheel}`
		return [
			variable(`${id}_label`, `${name} Label`),
			variable(`${id}_stringval`, `${name} String Value`),
			variable(`${id}_floatval`, `${name} Float Value`),
			variable(`${id}_oscname`, `${name} param name`),
		]
	}),
])

// Eos shows six soft keys at a time, with six more behind {More SK}.
const SOFTKEY_VARIABLES = numbersTo(NUM_SOFTKEYS).map((key) =>
	variable(`softkey_label_${key}`, `Soft key ${key}'s label`),
)

function labelVariables(targets) {
	return targets.map(({ type, number }) => variable(labelId(type, number), `${type} ${number}'s label`))
}

function submasterVariables(config, targets) {
	if (!config.sub_levels) return []
	return targets
		.filter(({ type }) => type === 'sub')
		.flatMap(({ number }) => [
			variable(submasterLevelId(number), `sub ${number}'s level in percent`),
			variable(submasterTypeId(number), `sub ${number}'s type`),
		])
}

function directSelectVariables(banks) {
	return banks.flatMap(([bank, count]) => [
		variable(directSelectId(bank, 'name'), `Direct selects ${bank}: what it's showing`),
		variable(directSelectId(bank, 'page'), `Direct selects ${bank}: page number`),
		...numbersTo(count).flatMap((button) => [
			variable(directSelectId(bank, `${button}_label`), `Direct selects ${bank}: button ${button}'s label`),
			variable(directSelectId(bank, `${button}_number`), `Direct selects ${bank}: button ${button}'s number in Eos`),
		]),
	])
}

/**
 * @param targets  What's in the show. Labels only have a variable while their target exists.
 * @param directSelectBanks  The open banks, as [bank, count] pairs.
 */
function getVariableDefinitions(config, targets = [], directSelectBanks = []) {
	return [
		...CUE_VARIABLES,
		...CONSOLE_VARIABLES,
		...PARAMETER_VARIABLES,
		...CATEGORY_VARIABLES,
		...SOFTKEY_VARIABLES,
		...labelVariables(targets),
		...submasterVariables(config, targets),
		...directSelectVariables(directSelectBanks),
	]
}

const blank = (definitions) => Object.fromEntries(definitions.map(({ variableId }) => [variableId, '']))

module.exports = { getVariableDefinitions, blankValues: blank }
