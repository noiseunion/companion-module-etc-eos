/** Named timers that can be restarted, and all cancelled together. */
class Timers {
	constructor() {
		this.running = new Map()
	}

	/** Runs the callback after a delay, replacing any timer already running under this name. */
	restart(name, callback, delay) {
		this.cancel(name)
		const timer = setTimeout(() => {
			this.running.delete(name)
			callback()
		}, delay)
		this.running.set(name, timer)
	}

	cancel(name) {
		clearTimeout(this.running.get(name))
		this.running.delete(name)
	}

	cancelAll() {
		for (const name of [...this.running.keys()]) this.cancel(name)
	}
}

module.exports = { Timers }
