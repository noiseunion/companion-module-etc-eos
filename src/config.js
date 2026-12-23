const { Regex } = require('@companion-module/base')
const { ALL_LABELS, EOS_PORT, EOS_PORT_SLIP } = require('./constants')

const CONNECTION_FIELDS = ['host', 'user_id', 'use_slip']

function getConfigFields() {
	return [
		{ type: 'textinput', id: 'host', label: 'Target IP', width: 8, regex: Regex.IP },
		{ type: 'textinput', id: 'user_id', label: 'User ID', default: 1, width: 4, regex: '/^(-1|0|\\d+)$/' },
		{ type: 'checkbox', id: 'use_slip', label: 'Use TCP SLIP', default: false, required: true },
		{
			type: 'number',
			id: 'num_labels',
			label: 'Labels to track (-1 for all)',
			tooltip: 'The most groups to track, the most presets, and so on.',
			default: ALL_LABELS,
			min: ALL_LABELS,
			max: 9999,
			required: true,
		},
		{ type: 'checkbox', id: 'sub_levels', label: 'Track submaster levels', default: false, width: 12 },
	]
}

/** The most labels to track for each type. There's no limit unless the setting is a usable one. */
function labelLimit(config) {
	const limit = Math.floor(parseFloat(config?.num_labels))
	return limit >= 0 ? limit : Infinity
}

function eosPort(config) {
	return config.use_slip ? EOS_PORT_SLIP : EOS_PORT
}

/** Whether going from one config to another needs a new connection to the console. */
function requiresReconnect(before, after) {
	return CONNECTION_FIELDS.some((field) => before[field] !== after[field])
}

module.exports = { getConfigFields, labelLimit, eosPort, requiresReconnect }
