const { createHandlerContext } = require('../support/handler-context')

describe('show', () => {
	test('tracks the show name and versions', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/show/name', 'Christmas')
		receive('/eos/out/get/version', '3.3.10', '3.2.1', 1)
		expect(variables).toEqual({
			show_name: 'Christmas',
			eos_version: '3.3.10',
			fixture_library_version: '3.2.1',
			gel_swatch_type: 1,
		})
	})

	test('copes with older versions that only report themselves', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/get/version', '2.9.0')
		expect(variables).toEqual({ eos_version: '2.9.0', fixture_library_version: '', gel_swatch_type: '' })
	})

	test.each(['loaded', 'cleared'])('starts over when a show is %s', (event) => {
		const { receive, sync } = createHandlerContext()
		receive(`/eos/out/event/show/${event}`)
		expect(sync.start).toHaveBeenCalledTimes(1)
	})

	test('ignores messages with nothing in them', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/show/name')
		receive('/eos/out/get/version')
		receive('/eos/out/softkey/1')
		receive('/eos/out/color/hs')
		expect(variables).toEqual({})

		receive('/eos/out/user/1/cmd')
		receive('/eos/out/active/cue/text')
		receive('/eos/out/get/group/1/list/0/5')
		expect(variables).toMatchObject({ cmd: '', cue_active_label: '', group_label_1: '' })
	})
})

test('tracks soft key labels', () => {
	const { receive, variables } = createHandlerContext()
	receive('/eos/out/softkey/12', 'Offset')
	receive('/eos/out/softkey/1', '')
	expect(variables).toEqual({ softkey_label_12: 'Offset', softkey_label_1: '' })
})

test('tracks hue and saturation', () => {
	const { receive, variables } = createHandlerContext()
	receive('/eos/out/color/hs', 120.12345, 50)
	expect(variables).toMatchObject({ hue: '120.123', saturation: '50.000', enc_saturationv2_stringval: '50.000' })
})

describe('command line', () => {
	test.each([
		[1, true],
		['1', true],
		['-1', true],
		[2, false],
	])('as user %p, follows user 1: %p', (user_id, follows) => {
		const { receive, variables } = createHandlerContext({ user_id })
		receive('/eos/out/user/1/cmd', 'LIVE: Chan 1')
		expect(variables).toEqual(follows ? { cmd: 'LIVE: Chan 1' } : {})
	})
})

describe('channel', () => {
	test('reports each change of channel once', () => {
		const { receive, onChannelChanged } = createHandlerContext()
		receive('/eos/out/active/chan', '50  [100] Fresnel')
		receive('/eos/out/active/chan', '50  [75] Fresnel')
		receive('/eos/out/active/chan', '51  [100] Fresnel')
		receive('/eos/out/active/chan', '')
		receive('/eos/out/active/chan')
		expect(onChannelChanged.mock.calls).toEqual([['50'], ['51'], ['0']])
	})
})

describe('macros', () => {
	beforeEach(() => jest.useFakeTimers())
	afterEach(() => jest.useRealTimers())

	test('flags a macro as firing for a moment', () => {
		const { receive, variables, checkFeedbacks } = createHandlerContext()
		receive('/eos/out/event/macro/7')
		expect(variables).toEqual({ macro_fired: '7', last_macro: '7' })
		jest.advanceTimersByTime(100)
		expect(variables).toEqual({ macro_fired: '0', last_macro: '7' })
		expect(checkFeedbacks).toHaveBeenCalledTimes(2)
	})
})
