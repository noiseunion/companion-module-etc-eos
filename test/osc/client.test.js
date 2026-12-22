const { EosClient } = require('../../src/osc/client')
const { int, float, string } = require('../../src/osc/arguments')

describe('EosClient', () => {
	const sentBy = (use) => {
		const send = jest.fn()
		use(new EosClient(send))
		return send.mock.calls[0]
	}

	test.each([
		['chan', '5', '75', ['/eos/chan/5', [float(75)]]],
		['chan', '5', '150', ['/eos/chan/5', [float(100)]]],
		['group', '2', '50.9', ['/eos/group/2', [float(50)]]],
		['sub', '3', '50', ['/eos/sub/3', [float(0.5)]]],
		['sub', '3', 'full', ['/eos/sub/3/full']],
	])('sets %s %s to %s', (target, id, value, expected) => {
		expect(sentBy((client) => client.setIntensity(target, id, value))).toEqual(expected)
	})

	test.each([
		[{}, '/eos/newcmd', 'Chan 1#'],
		[{ clear: false }, '/eos/cmd', 'Chan 1#'],
		[{ run: false }, '/eos/newcmd', 'Chan 1'],
	])('sends a command with %j', (options, address, text) => {
		expect(sentBy((client) => client.command('Chan 1', options))).toEqual([address, [string(text)]])
	})

	test.each([
		['press', []],
		['hold', [float(1)]],
		['release', [float(0)]],
	])('can %s a submaster or soft key', (state, args) => {
		expect(sentBy((client) => client.bumpSubmaster('4', state))).toEqual(['/eos/sub/4/fire', args])
		expect(sentBy((client) => client.softkey('4', state))).toEqual(['/eos/softkey/4', args])
	})

	test('requests a label', () => {
		expect(sentBy((client) => client.requestLabel('group', 7))).toEqual(['/eos/get/group', [int(7)]])
	})
})
