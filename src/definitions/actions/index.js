const { commandActions } = require('./commands')
const { directSelectActions } = require('./direct-selects')
const { intensityActions } = require('./intensity')
const { keyActions } = require('./keys')
const { targetActions } = require('./targets')

function getActionDefinitions(client, directSelects) {
	return {
		...commandActions(client),
		...keyActions(client),
		...targetActions(client),
		...intensityActions(client),
		...directSelectActions(client, directSelects),
	}
}

module.exports = { getActionDefinitions }
