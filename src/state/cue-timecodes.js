/** Looks up the timecode of the active, pending and previous cues. Eos only gives it when asked. */
class CueTimecodes {
	constructor({ client, store }) {
		this.client = client
		this.store = store
		this.cues = new Map()
	}

	/** Eos repeats the active cue throughout a fade, so only ask when it's a different one. */
	cueChanged(type, list, number) {
		const cue = number === '' ? '' : `${list}/${number}`
		if (this.cues.get(type) === cue) return
		this.cues.set(type, cue)
		this.publish(type, '')
		if (cue) this.client.requestCue(list, number)
	}

	received(list, number, timecode) {
		for (const [type, cue] of this.cues) {
			if (cue === `${list}/${number}`) this.publish(type, timecode)
		}
	}

	refresh() {
		for (const cue of new Set(this.cues.values())) {
			if (cue) this.client.requestCue(...cue.split('/'))
		}
	}

	publish(type, timecode) {
		this.store.publish({ [`cue_${type}_timecode`]: timecode })
	}
}

module.exports = { CueTimecodes }
