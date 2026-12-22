const int = (value) => ({ type: 'i', value })
const float = (value) => ({ type: 'f', value })
const string = (value) => ({ type: 's', value })

// A double-quoted string (closing quote optional), or a run of anything but spaces.
const TOKEN = /"[^"]*"?|[^\s]+/g

function parseToken(token) {
	if (!isNaN(token)) {
		return token.includes('.') ? float(parseFloat(token)) : int(parseInt(token, 10))
	}

	if (token.startsWith('{')) {
		try {
			return JSON.parse(token)
		} catch {
			// Not JSON after all, so send it as text.
		}
	}

	return string(token.replace(/["']/g, ''))
}

/**
 * Turns text such as `1 "two words" 2.5` into typed OSC arguments.
 * Based on companion-module-generic-osc, Copyright (c) 2018 Bitfocus AS, William Viker & Håkon Nessjøen (MIT).
 */
function parseArguments(text) {
	const tokens = String(text).replace(/[“”]/g, '"').match(TOKEN) ?? []
	return tokens.map(parseToken)
}

module.exports = { int, float, string, parseArguments }
