const { parseWheel } = require('../../src/parsers/wheel')

test.each([
	[['Pan [45]', 2, 45], { label: 'Pan', stringValue: '45', category: 2, floatValue: '45.000' }],
	[['X Focus  [ -3.2]', 2, -3.21], { label: 'X Focus', stringValue: ' -3.2', category: 2, floatValue: '-3.210' }],
	[['No value', 0, null], { label: 'No value', stringValue: '0', category: 0, floatValue: 0 }],
	[[], { label: '', stringValue: '0', category: 0, floatValue: 0 }],
])('parses %j', (values, expected) => {
	expect(parseWheel(values)).toEqual(expected)
})
