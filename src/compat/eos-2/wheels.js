const ADDRESS = /^\/eos\/out\/active\/wheel\/\d+$/

// The level as shown in the text, such as the 45 in "Pan  [45]".
const SHOWN_LEVEL = /\[([^\]]*)\]/

/** Eos 2 sends a wheel's text and category, but not its exact level. */
function matches({ address, args = [] }) {
	return ADDRESS.test(address) && args.length === 2
}

/** Fills in the level from the text. It's a whole number there, so that's as exact as it gets. */
function translate({ address, args }) {
	const shown = Number(String(args[0].value).match(SHOWN_LEVEL)?.[1])
	return { address, args: [...args, { type: 'f', value: shown || 0 }] }
}

module.exports = { matches, translate }
