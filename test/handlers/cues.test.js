const { createHandlerContext } = require('../support/handler-context')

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

	test.each(['pending', 'previous'])('clears the %s cue when there is none', (type) => {
		const { receive, variables } = createHandlerContext()
		receive(`/eos/out/${type}/cue/1/2`)
		receive(`/eos/out/${type}/cue`)
		expect(variables).toMatchObject({ [`cue_${type}_list`]: '', [`cue_${type}_num`]: '' })
	})
})
