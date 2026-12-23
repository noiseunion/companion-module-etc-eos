const { createHandlerContext } = require('../support/handler-context')

// A cue's details, as in the example in ETC's show control guide.
const cueDetails = (timecode) =>
	[0, 'uid', 'Drums', 0, 0, 0, 0, 0, 0, 6000, 0, 0, 0, true, 901, 90, '', 'B', 'A', 3, 0, 0, true, 1, false].concat(
		timecode,
		0,
	)

describe('cues', () => {
	test.each(['active', 'pending', 'previous'])('tracks the %s cue', (type) => {
		const { receive, variables, checkFeedbacks } = createHandlerContext()
		receive(`/eos/out/${type}/cue/1/51.1`, 0.5)
		receive(`/eos/out/${type}/cue/text`, '1/51.1 Drums 3.0 100%')

		expect(variables).toMatchObject({
			[`cue_${type}_list`]: '1',
			[`cue_${type}_num`]: '51.1',
			[`cue_${type}_label`]: ' Drums',
			[`cue_${type}_duration`]: '3.0',
		})
		expect(checkFeedbacks).toHaveBeenCalledWith(`${type}_cue`)
	})

	test('only the active cue has an intensity', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/cue/text', '1/2 3.0 80%')
		receive('/eos/out/pending/cue/text', '1/3 3.0 90%')
		expect(variables.cue_active_intensity).toBe('80%')
		expect(variables).not.toHaveProperty('cue_pending_intensity')
	})

	test('clears the active cue when nothing is active', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/cue/1/2', 1)
		receive('/eos/out/active/cue/text', '')
		expect(variables).toMatchObject({ cue_active_list: '', cue_active_num: '', cue_active_label: '' })
	})

	test.each(['active', 'pending', 'previous'])('looks up the timecode of the %s cue', (type) => {
		const { receive, variables, client } = createHandlerContext()
		receive(`/eos/out/${type}/cue/1/51.1`, 0)
		receive(`/eos/out/${type}/cue/1/51.1`, 0.5)
		expect(client.requestCue.mock.calls).toEqual([['1', '51.1']])

		receive('/eos/out/get/cue/1/51.1/0/list/0/27', ...cueDetails('00:01:30:12'))
		expect(variables[`cue_${type}_timecode`]).toBe('00:01:30:12')
	})

	test('clears the timecode when the cue changes', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/cue/1/1', 0)
		receive('/eos/out/get/cue/1/1/0/list/0/27', ...cueDetails('00:00:10:00'))
		receive('/eos/out/active/cue/1/2', 0)
		expect(variables.cue_active_timecode).toBe('')
	})

	test('ignores the timecodes of other cues and parts', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/cue/1/1', 0)
		receive('/eos/out/get/cue/1/2/0/list/0/27', ...cueDetails('00:00:20:00'))
		receive('/eos/out/get/cue/1/1/1/list/0/27', ...cueDetails('00:00:30:00'))
		expect(variables.cue_active_timecode).toBe('')
	})

	test('leaves the timecode blank when Eos sends none', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/cue/1/1', 0)
		receive('/eos/out/get/cue/1/1/0/list/0/3', 0, 'uid', 'Drums')
		expect(variables.cue_active_timecode).toBe('')
	})

	test.each([
		['a cue is edited', '/eos/out/notify/cue/1/list/0/2'],
		['a timecode is edited', '/eos/out/notify/event/1/list/0/2'],
	])('looks up timecodes again when %s, asking once per cue', (_change, address) => {
		const { receive, client } = createHandlerContext()
		receive('/eos/out/active/cue/1/1', 1)
		receive('/eos/out/previous/cue/1/1')
		receive('/eos/out/pending/cue')
		client.requestCue.mockClear()
		receive(address, 5, 1)
		expect(client.requestCue.mock.calls).toEqual([['1', '1']])
	})

	test.each(['pending', 'previous'])('keeps the %s cue when Eos only sends its progress', (type) => {
		const { receive, variables } = createHandlerContext()
		receive(`/eos/out/${type}/cue/1/2`)
		receive(`/eos/out/${type}/cue`, 0.5)
		expect(variables).toMatchObject({ [`cue_${type}_list`]: '1', [`cue_${type}_num`]: '2' })
	})

	test.each(['pending', 'previous'])('clears the %s cue when there is none', (type) => {
		const { receive, variables } = createHandlerContext()
		receive(`/eos/out/${type}/cue/1/2`)
		receive(`/eos/out/${type}/cue`)
		expect(variables).toMatchObject({ [`cue_${type}_list`]: '', [`cue_${type}_num`]: '' })
	})
})
