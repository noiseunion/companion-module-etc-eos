const fs = require('node:fs')
const path = require('node:path')
const { buildReference, REFERENCE_FILE } = require('../scripts/reference')
const { getConfigFields } = require('../src/config')
const { getActionDefinitions } = require('../src/definitions/actions')
const { getFeedbackDefinitions } = require('../src/definitions/feedbacks')
const { getVariableDefinitions } = require('../src/definitions/variables')

const help = fs.readFileSync(path.join(__dirname, '../companion/HELP.md'), 'utf8')

test('the reference is up to date (run "yarn docs" if not)', () => {
	expect(fs.readFileSync(REFERENCE_FILE, 'utf8')).toBe(buildReference())
})

describe('the help page', () => {
	const names = (definitions) => Object.values(definitions).map(({ name }) => name)

	test.each([...names(getActionDefinitions()), ...names(getFeedbackDefinitions())])('covers "%s"', (name) => {
		expect(help).toContain(`| ${name} `)
	})

	test.each(getConfigFields().map(({ label }) => label.replace(/ \(.*/, '')))('covers the "%s" setting', (label) => {
		expect(help).toContain(`**${label}**`)
	})

	test('covers every variable that is always there', () => {
		const ids = getVariableDefinitions({}, [], []).map(({ variableId }) => variableId)
		const documented = (id) => help.includes(id.replace(/_(string|float)val$/, '')) || /^cat\d/.test(id)
		expect(ids.filter((id) => !documented(id))).toEqual([])
	})
})
