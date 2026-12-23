const fs = require('node:fs')
const path = require('node:path')
const { getConfigFields } = require('../src/config')
const { DIRECT_SELECT_TYPES, LABEL_TYPES } = require('../src/constants')
const { getActionDefinitions } = require('../src/definitions/actions')
const { getFeedbackDefinitions } = require('../src/definitions/feedbacks')
const { getVariableDefinitions } = require('../src/definitions/variables')
const { WHEEL_PARAMETERS } = require('../src/definitions/wheel-parameters')

const REFERENCE_FILE = path.join(__dirname, '../docs/reference.md')

const code = (value) => `\`${value}\``

function describeOption({ id, type, label, choices, tooltip, useVariables, default: value }) {
	const parts = [`- ${code(id)} (${type}): ${label}.`]
	if (choices) parts.push(`One of ${choices.map((choice) => `${code(choice.id)} (${choice.label})`).join(', ')}.`)
	if (tooltip) parts.push(tooltip)
	if (value !== undefined) parts.push(`Default: ${code(value)}.`)
	if (useVariables) parts.push('Accepts variables.')
	return parts.join(' ')
}

function describeDefinitions(definitions) {
	return Object.entries(definitions).flatMap(([id, { name, options }]) => [
		`### ${name}`,
		'',
		`ID: ${code(id)}`,
		'',
		...(options.length > 0 ? options.map(describeOption) : ['No options.']),
		'',
	])
}

/** Turns the thousands of numbered variables into a short list of patterns. */
function variablePatterns() {
	const targets = [{ type: 'sub', number: '1' }]
	const patterns = new Map()
	for (const { variableId, name } of getVariableDefinitions({ sub_levels: true }, targets, [[1, 1]])) {
		if (variableId.startsWith('enc_') || variableId.startsWith('sub_label')) continue
		const id = variableId
			.replace(/^cat\d+/, 'catC')
			.replace(/_wheel_\d+_/, '_wheel_W_')
			.replace(/^softkey_label_\d+/, 'softkey_label_N')
			.replace(/^(sub_(?:level|type))_\d+/, '$1_N')
			.replace(/^ds_\d+_\d+_/, 'ds_B_N_')
			.replace(/^ds_\d+_/, 'ds_B_')
		const description = name
			.replace(/category \d+/i, 'category C')
			.replace(/Wheel \d+/, 'wheel W')
			.replace(/Soft key \d+/, 'Soft key N')
			.replace(/sub \d+/, 'submaster N')
			.replace(/Direct selects \d+/, 'Direct selects bank B')
			.replace(/button \d+/, 'button N')
		if (!patterns.has(id)) patterns.set(id, description)
	}
	return [...patterns].map(([id, description]) => `- ${code(id)}: ${description}`)
}

/** Everything the module offers Companion, with the IDs its configs use. */
function buildReference() {
	const lines = [
		'# Reference',
		'',
		"Every setting, action, feedback and variable, with the IDs used in Companion's configs.",
		'',
		'This file is generated from the code. To change it, run `yarn docs`.',
		'',
		'## Settings',
		'',
		...getConfigFields().map(describeOption),
		'',
		'## Actions',
		'',
		...describeDefinitions(getActionDefinitions()),
		'## Feedbacks',
		'',
		...describeDefinitions(getFeedbackDefinitions()),
		'## Variables',
		'',
		"On a button, write these as `$(etc-eos:cue_active_num)`. Use the connection's own label if it isn't `etc-eos`.",
		'',
		...variablePatterns(),
		'',
		'### Labels',
		'',
		'`TYPE_label_N` is the label of number N. It only exists while N is in the show. N can be a decimal, such as `group_label_6.1`.',
		'',
		`TYPE is one of ${LABEL_TYPES.map(code).join(', ')}.`,
		'',
		'### Encoders',
		'',
		"These follow the selected channels, and are empty when they don't have that parameter. Add `_stringval` for the text Eos shows, or `_floatval` for the number.",
		'',
		...[...new Set(Object.values(WHEEL_PARAMETERS))].map((id) => `- ${code(id)}`),
		'',
		'## Direct select types',
		'',
		...Object.entries(DIRECT_SELECT_TYPES).map(([id, label]) => `- ${code(id)}: ${label}`),
		'',
	]
	return lines.join('\n')
}

if (require.main === module) fs.writeFileSync(REFERENCE_FILE, buildReference())

module.exports = { buildReference, REFERENCE_FILE }
