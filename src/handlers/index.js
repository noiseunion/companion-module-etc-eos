const { MessageRouter } = require('../osc/router')
const { registerChannel } = require('./channel')
const { registerColor } = require('./color')
const { registerCommandLine } = require('./command-line')
const { registerCueTimecode } = require('./cue-timecode')
const { registerCues } = require('./cues')
const { registerFaders } = require('./faders')
const { registerLabels } = require('./labels')
const { registerMacros } = require('./macros')
const { registerShow } = require('./show')
const { registerSoftkeys } = require('./softkeys')
const { registerWheels } = require('./wheels')

const HANDLERS = [
	registerCues,
	registerCueTimecode,
	registerShow,
	registerSoftkeys,
	registerCommandLine,
	registerMacros,
	registerChannel,
	registerLabels,
	registerFaders,
	registerColor,
	registerWheels,
]

/** Builds the router for everything Eos sends us. Each handler takes what it needs from `context`. */
function createRouter(context) {
	const router = new MessageRouter()
	HANDLERS.forEach((register) => register(router, context))
	return router
}

module.exports = { createRouter }
