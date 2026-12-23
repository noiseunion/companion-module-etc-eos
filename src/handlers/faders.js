const { FADER_BANK } = require('../constants')

/** Follows the faders in our bank. Banks set up by custom OSC buttons are left alone. */
function registerFaders(router, { submasterLevels }) {
	router.on(new RegExp(`^/eos/fader/${FADER_BANK}/(\\d+)$`), ({ params: [fader], values: [level] }) =>
		submasterLevels.levelChanged(fader, level),
	)

	router.on(new RegExp(`^/eos/out/fader/${FADER_BANK}/(\\d+)/name$`), ({ params: [fader], values: [name = ''] }) =>
		submasterLevels.nameChanged(fader, name),
	)
}

module.exports = { registerFaders }
