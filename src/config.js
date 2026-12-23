const { Regex } = require('@companion-module/base')
const { DEFAULT_NUM_LABELS, EOS_PORT, EOS_PORT_SLIP } = require('./constants')

const CONNECTION_FIELDS = ['host', 'user_id', 'use_slip']

function getConfigFields() {
	return [
		{ type: 'textinput', id: 'host', label: 'Target IP', width: 8, regex: Regex.IP },
		{ type: 'textinput', id: 'user_id', label: 'User ID', default: 1, width: 4, regex: '/^(-1|0|\\d+)$/' },
		{ type: 'checkbox', id: 'use_slip', label: 'Use TCP SLIP', default: false, required: true },
		{
			type: 'number',
			id: 'num_labels',
			label: 'Labels to poll',
			default: DEFAULT_NUM_LABELS,
			min: 1,
			max: 9999,
			required: true,
		},
		{ type: 'checkbox', id: 'sub_levels', label: 'Track submaster levels', default: false, width: 12 },
	]
}

/** The number of labels to poll for each type, falling back to the default when the setting isn't usable. */
function labelsToPoll(config) {
	const count = Math.floor(Number(config?.num_labels))
	return Number.isFinite(count) && count > 0 ? count : DEFAULT_NUM_LABELS
}

function eosPort(config) {
	return config.use_slip ? EOS_PORT_SLIP : EOS_PORT
}

/** Whether going from one config to another needs a new connection to the console. */
function requiresReconnect(before, after) {
	return CONNECTION_FIELDS.some((field) => before[field] !== after[field])
}

module.exports = { getConfigFields, labelsToPoll, eosPort, requiresReconnect }
