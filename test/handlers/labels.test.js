const { createHandlerContext } = require('../support/handler-context')
const { changedTargets } = require('../../src/handlers/labels')

describe('labels', () => {
	test.each(['group', 'preset', 'macro', 'ip', 'fp', 'cp', 'bp', 'sub', 'fx'])('tracks %s labels', (type) => {
		const { receive, variables } = createHandlerContext()
		receive(`/eos/out/get/${type}/3/list/0/5`, 0, 'uid', 'Front')
		expect(variables).toEqual({ [`${type}_label_3`]: 'Front' })

		receive(`/eos/out/get/${type}/3`)
		expect(variables).toEqual({ [`${type}_label_3`]: '' })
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

	test('requests changed labels again, up to the limit', () => {
		const { receive, client } = createHandlerContext({ num_labels: 10 })
		receive('/eos/out/notify/group/list/0/4', 99, 3, '9-12')
		expect(client.requestLabel.mock.calls).toEqual([
			['group', 3],
			['group', 9],
			['group', 10],
		])
	})

	test('follows changes to built-in effects, but not to others with high numbers', () => {
		const { receive, client } = createHandlerContext({ num_labels: 10 })
		receive('/eos/out/notify/fx/list/0/2', 1, 901)
		receive('/eos/out/notify/fx/list/0/2', 2, 500)
		receive('/eos/out/notify/sub/list/0/2', 3, 901)
		expect(client.requestLabel.mock.calls).toEqual([['fx', 901]])
	})

	test('expands ranges and skips part-numbered targets', () => {
		expect(changedTargets([1, '3-5', '7.5', 'x'])).toEqual([1, 3, 4, 5])
	})
})
