const { createHandlerContext } = require('../support/handler-context')

describe('labels', () => {
	test.each(['group', 'preset', 'macro', 'ip', 'fp', 'cp', 'bp', 'sub', 'fx'])('tracks %s labels', (type) => {
		const { receive, variables } = createHandlerContext()
		receive(`/eos/out/get/${type}/3/list/0/5`, 0, 'uid', 'Front')
		expect(variables).toMatchObject({ [`${type}_label_3`]: 'Front' })

		receive(`/eos/out/get/${type}/3`)
		expect(variables).toMatchObject({ [`${type}_label_3`]: '' })
	})

	test.each(['Additive', 'Inhibitive'])('tells when a submaster is %s', (type) => {
		const { receive, variables } = createHandlerContext()
		// As sent by Eos 3.3.10.
		receive('/eos/out/get/sub/1/list/0/13', 0, 'uid', 'House Lights', type, 'Proportional', true, false, true)
		expect(variables).toEqual({ sub_label_1: 'House Lights', sub_type_1: type })
	})

	test('tells an unnamed palette from one that does not exist', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/get/cp/4/list/0/5', 0, 'uid', '')
		expect(variables.cp_label_4).toBe(' ')
		receive('/eos/out/get/cp/4')
		expect(variables.cp_label_4).toBe('')
	})

	test('leaves other unnamed targets blank', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/get/group/4/list/0/5', 0, 'uid', '')
		expect(variables.group_label_4).toBe('')
	})

	test('ignores the channel lists that come with palettes', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/get/cp/4/channels/list/0/3', 0, 'uid', '1-5')
		receive('/eos/out/get/cp/4/byType/list/0/2', 0, 'uid')
		expect(variables).toEqual({})
	})

	test('requests changed labels again, decimals included', () => {
		const { receive, client } = createHandlerContext()
		receive('/eos/out/notify/group/list/0/3', 99, 3, '7.5')
		expect(client.requestLabel.mock.calls).toEqual([
			['group', 3],
			['group', '7.5'],
		])
		expect(client.requestCount).not.toHaveBeenCalled()
	})

	test('looks at the whole list again when a range changes', () => {
		const { receive, client } = createHandlerContext()
		receive('/eos/out/notify/group/list/0/3', 99, 3, '9-12')
		expect(client.requestCount.mock.calls).toEqual([['group']])
		expect(client.requestLabel).not.toHaveBeenCalled()
	})

	test('looks at the whole list again after any change when only tracking some of it', () => {
		const { receive, client } = createHandlerContext({ num_labels: 2 })
		receive('/eos/out/notify/group/list/0/2', 99, 3)
		expect(client.requestCount.mock.calls).toEqual([['group']])
		expect(client.requestLabel).not.toHaveBeenCalled()
	})

	test('requests each target once Eos says how many there are', () => {
		const { receive, client } = createHandlerContext()
		receive('/eos/out/get/cp/count', 3)
		expect(client.requestByIndex.mock.calls).toEqual([
			['cp', 0],
			['cp', 1],
			['cp', 2],
		])
	})
})
