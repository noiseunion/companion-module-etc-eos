const { translateMessage } = require('../../src/compat')

const message = (address, ...values) => ({ address, args: values.map((value) => ({ value })) })

// As sent by Eos 2.9.3.
test.each([
	['Pan  [-35]', 2, -35],
	['Zoom  [12]', 5, 12],
	['Gobo Select  [Open]', 4, 0],
	['  [0]', 0, 0],
	['No level', 3, 0],
])('fills in the level of %j', (text, category, level) => {
	const { args } = translateMessage(message('/eos/out/active/wheel/3', text, category))
	expect(args.map(({ value }) => value)).toEqual([text, category, level])
})

test.each([
	['a wheel from Eos 3', message('/eos/out/active/wheel/1', 'Zoom  [12]', 5, 12.4)],
	['a wheel with nothing in it', message('/eos/out/active/wheel/1')],
	['anything else', message('/eos/out/active/chan', '51')],
	['a message without arguments', { address: '/eos/out/active/cue' }],
])('leaves %s alone', (_, original) => {
	expect(translateMessage(original)).toBe(original)
})
