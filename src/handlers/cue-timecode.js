// Where the timecode is among a cue's details.
const TIMECODE_INDEX = 25

/** Keeps the cue timecode variables up to date. */
function registerCueTimecode(router, { timecodes }) {
	// The third number is the part. The timecode belongs to the cue as a whole, which is part 0.
	router.on(
		/^\/eos\/out\/get\/cue\/([\d.]+)\/([\d.]+)\/0\/list\/[\d.]+\/[\d.]+$/,
		({ params: [list, number], values }) => timecodes.received(list, number, values[TIMECODE_INDEX] ?? ''),
	)

	router.on(/^\/eos\/out\/notify\/cue\/[\d.]+\/list\/[\d.]+\/[\d.]+$/, () => timecodes.refresh())
}

module.exports = { registerCueTimecode }
