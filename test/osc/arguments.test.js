const { int, float, string, parseArguments } = require('../../src/osc/arguments')

test.each([
	['1 "test" 2.5', [int(1), string('test'), float(2.5)]],
	['"two words" -3', [string('two words'), int(-3)]],
	['“curly quotes”', [string('curly quotes')]],
	['  spaced   out  ', [string('spaced'), string('out')]],
	['-1.0', [float(-1)]],
	['', []],
	["it's", [string('its')]],
	['"never closed', [string('never closed')]],
	['{"type":"f","value":3}', [float(3)]],
	['{broken', [string('{broken')]],
])('parses %j', (text, expected) => {
	expect(parseArguments(text)).toEqual(expected)
})
