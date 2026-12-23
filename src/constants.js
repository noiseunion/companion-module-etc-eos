// Named in Eos far less often than the others, so they need to be listed even without a label.
const OFTEN_UNNAMED_TYPES = ['ip', 'fp', 'cp', 'bp', 'sub', 'fx']

module.exports = {
	EOS_PORT: 3032,
	EOS_PORT_SLIP: 3037,

	// For the "Labels to track" setting.
	ALL_LABELS: -1,
	NUM_SOFTKEYS: 12,

	// Eos sorts encoder wheels into categories 0 to 6.
	WHEEL_CATEGORIES: [0, 1, 2, 3, 4, 5, 6],
	WHEELS_PER_CATEGORY: 64,

	OFTEN_UNNAMED_TYPES,
	LABEL_TYPES: ['group', 'preset', 'macro', ...OFTEN_UNNAMED_TYPES],

	// Eos keeps its built-in effects here, well above the numbers people use for their own.
	BUILT_IN_EFFECTS: { first: 901, last: 918 },

	// The names Eos uses in OSC, and what to call them.
	DIRECT_SELECT_TYPES: {
		group: 'Groups',
		ip: 'Intensity palettes',
		fp: 'Focus palettes',
		cp: 'Color palettes',
		bp: 'Beam palettes',
		preset: 'Presets',
		sub: 'Submasters',
		fx: 'Effects',
		macro: 'Macros',
		snap: 'Snapshots',
		ms: 'Magic sheets',
		scene: 'Scenes',
		curve: 'Curves',
		pixmap: 'Pixel maps',
		chan: 'Channels',
	},
	MAX_DIRECT_SELECTS: 100,

	// A high bank number, to stay clear of banks people set up with custom OSC buttons.
	FADER_BANK: 99,
	FADER_COUNT: 100,
}
