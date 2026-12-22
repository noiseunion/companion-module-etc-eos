const PALETTE_TYPES = ['ip', 'fp', 'cp', 'bp']

module.exports = {
	EOS_PORT: 3032,
	EOS_PORT_SLIP: 3037,

	DEFAULT_NUM_LABELS: 30,
	NUM_SOFTKEYS: 12,

	// Eos sorts encoder wheels into categories 0 to 6.
	WHEEL_CATEGORIES: [0, 1, 2, 3, 4, 5, 6],
	WHEELS_PER_CATEGORY: 64,

	PALETTE_TYPES,
	LABEL_TYPES: ['group', 'preset', 'macro', ...PALETTE_TYPES],
}
