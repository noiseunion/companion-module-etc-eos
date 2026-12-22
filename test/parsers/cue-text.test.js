const { parseCueText, isBlankCue } = require('../../src/parsers/cue-text')

test.each([
	['1/0.91 test 59.0', { label: ' test', duration: '59.0', intensity: '' }],
	[
		'1/2 before after / max. colon : 100% end 1.0 100%',
		{ label: ' before after / max. colon : 100% end', duration: '1.0', intensity: '100%' },
	],
	['1/2 min 0.0 100%', { label: ' min', duration: '0.0', intensity: '100%' }],
	['51.1 Drums 3.0 100%', { label: ' Drums', duration: '3.0', intensity: '100%' }],
	['51.1 3.0 100%', { label: '', duration: '3.0', intensity: '100%' }],
	['51.1 3.0', { label: '', duration: '3.0', intensity: '' }],
	['not-a-parseable-cue', { label: 'not-a-parseable-cue' }],
])('parses %j', (text, expected) => {
	expect(parseCueText(text)).toEqual(expected)
})

test('recognizes when no cue is active', () => {
	expect(isBlankCue('')).toBe(true)
	expect(isBlankCue(' 0.0 ')).toBe(true)
	expect(isBlankCue('1/2 Drums 3.0')).toBe(false)
})
