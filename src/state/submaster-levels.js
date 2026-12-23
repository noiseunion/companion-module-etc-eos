const { FADER_BANK, FADER_COUNT } = require('../constants')

// Eos names a submaster's fader "S 1 House Lights".
const SUBMASTER = /^S ([\d.]+)(?: |$)/

const variableId = (number) => `sub_level_${number}`

/**
 * Knows the level of every submaster that's on a fader.
 *
 * Eos doesn't report submaster levels directly. It does report faders, once we've set up a bank of them, so we work out
 * which fader each submaster is on.
 */
class SubmasterLevels {
	constructor({ client, store, isEnabled }) {
		this.client = client
		this.store = store
		this.isEnabled = isEnabled
		this.faders = new Map()
		this.levels = {}
	}

	/** Eos forgets the bank after a reset, so this is needed each time. */
	follow() {
		if (this.isEnabled()) this.client.createFaderBank(FADER_BANK, FADER_COUNT)
	}

	levelChanged(fader, level) {
		this.update(fader, { level })
	}

	/** The name arrives after the level, and changes when something else is put on the fader. */
	nameChanged(fader, name) {
		this.update(fader, { submaster: name.match(SUBMASTER)?.[1] })
	}

	update(fader, change) {
		this.faders.set(fader, { ...this.faders.get(fader), ...change })
		this.publish()
	}

	publish() {
		const levels = {}
		for (const { submaster, level } of this.faders.values()) {
			if (submaster && level !== undefined) levels[variableId(submaster)] = Math.round(level * 100)
		}

		const gone = Object.keys(this.levels).filter((id) => !(id in levels))
		const changed = Object.entries(levels).filter(([id, level]) => this.levels[id] !== level)
		this.levels = levels

		if (gone.length + changed.length > 0) {
			this.store.publish({ ...Object.fromEntries(gone.map((id) => [id, ''])), ...Object.fromEntries(changed) })
		}
	}

	toVariables() {
		return this.levels
	}
}

module.exports = { SubmasterLevels, variableId }
