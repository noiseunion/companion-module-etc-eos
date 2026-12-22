/** Sends each incoming message to the first handler whose pattern matches its address. */
class MessageRouter {
	constructor() {
		this.routes = []
	}

	/**
	 * @param pattern  An exact address, or a RegExp whose captures are passed to the handler as `params`.
	 * @param handler  Called with { address, params, values }, where `values` are the bare argument values.
	 */
	on(pattern, handler) {
		const match =
			typeof pattern === 'string'
				? (address) => (address === pattern ? [] : null)
				: (address) => address.match(pattern)?.slice(1) ?? null
		this.routes.push({ match, handler })
		return this
	}

	/** Returns whether a handler was found. */
	dispatch({ address, args = [] }) {
		for (const { match, handler } of this.routes) {
			const params = match(address)
			if (params) {
				handler({ address, params, values: args.map((arg) => arg.value) })
				return true
			}
		}
		return false
	}
}

module.exports = { MessageRouter }
