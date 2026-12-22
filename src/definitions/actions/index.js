const { commandActions } = require('./commands')
const { intensityActions } = require('./intensity')
const { keyActions } = require('./keys')
const { targetActions } = require('./targets')

function getActionDefinitions(client) {
	return { ...commandActions(client), ...keyActions(client), ...targetActions(client), ...intensityActions(client) }
}

module.exports = { getActionDefinitions }
