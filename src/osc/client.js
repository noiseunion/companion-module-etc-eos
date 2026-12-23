const { int, float, string } = require('./arguments')

const BUTTON_STATES = { press: [], hold: [float(1)], release: [float(0)] }

function intensityArgument(target, value) {
	// Submasters take 0.0 to 1.0. Channels and groups take whole percentages.
	return target === 'sub' ? float(Math.min(100, parseFloat(value)) / 100) : float(Math.min(100, parseInt(value, 10)))
}

/** The commands this module can send to Eos, in Eos's vocabulary. */
class EosClient {
	constructor(send) {
		this.send = send
	}

	// Session

	reset() {
		this.send('/eos/reset')
	}

	useUser(userId) {
		this.send('/eos/user', [int(userId)])
	}

	subscribe() {
		this.send('/eos/subscribe', [int(1)])
	}

	requestVersion() {
		this.send('/eos/get/version')
	}

	/** Asks for one target. Eos only accepts decimal numbers as part of the address. */
	requestLabel(type, number) {
		if (Number.isInteger(Number(number))) this.send(`/eos/get/${type}`, [int(Number(number))])
		else this.send(`/eos/get/${type}/${number}`)
	}

	/** Asks how many targets of a type there are. */
	requestCount(type) {
		this.send(`/eos/get/${type}/count`)
	}

	/** Asks for a target by its position in the list, counting from 0. */
	requestByIndex(type, index) {
		this.send(`/eos/get/${type}/index/${index}`)
	}

	/** Asks for a cue's details. Part 0 is the cue itself. */
	requestCue(list, number) {
		this.send(`/eos/get/cue/${list}/${number}/0`)
	}

	/** Sets up a bank of faders. Eos reports their names and levels from then on, until the next reset. */
	createFaderBank(bank, count) {
		this.send(`/eos/fader/${bank}/config/${count}`)
	}

	// Direct selects

	openDirectSelects(bank, { type, count, flexi }) {
		this.send(`/eos/ds/${bank}/${type}/${flexi ? 'flexi/' : ''}${count}`)
	}

	/** @param pages  How far to move. Negative goes back. Eos stops at the first and last page. */
	pageDirectSelects(bank, pages) {
		this.send(`/eos/ds/${bank}/page/${pages}`)
	}

	pressDirectSelect(bank, button, state) {
		this.send(`/eos/ds/${bank}/${button}`, BUTTON_STATES[state])
	}

	// Command line and keys

	command(text, { clear = true, run = true } = {}) {
		this.send(clear ? '/eos/newcmd' : '/eos/cmd', [string(run ? `${text}#` : text)])
	}

	pressKey(key) {
		this.send(`/eos/key/${key}`)
	}

	holdKey(key) {
		this.send(`/eos/key/${key}`, [float(1)])
	}

	softkey(key, state) {
		this.send(`/eos/softkey/${key}`, BUTTON_STATES[state])
	}

	// Targets

	fireCue(list, number) {
		this.send(`/eos/cue/${list}/${number}/fire`)
	}

	fireMacro(number) {
		this.send('/eos/macro/fire', [int(Number(number))])
	}

	firePreset(number) {
		this.send(`/eos/preset/${number}/fire`)
	}

	bumpSubmaster(number, state) {
		this.send(`/eos/sub/${number}/fire`, BUTTON_STATES[state])
	}

	/** @param value  A percentage, or a keyword such as "out" or "full". */
	setIntensity(target, id, value) {
		if (isNaN(value)) {
			this.send(`/eos/${target}/${id}/${value}`)
		} else {
			this.send(`/eos/${target}/${id}`, [intensityArgument(target, value)])
		}
	}
}

module.exports = { EosClient }
