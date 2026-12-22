const { createHandlerContext } = require('../support/handler-context')
const { changedTargets } = require('../../src/handlers/labels')

describe('labels', () => {
	test.each(['group', 'preset', 'macro'])('tracks %s labels', (type) => {
		const { receive, variables } = createHandlerContext()
		receive(`/eos/out/get/${type}/3/list/0/5`, 0, 'uid', 'Front')
		expect(variables).toEqual({ [`${type}_label_3`]: 'Front' })

		receive(`/eos/out/get/${type}/3`)
		expect(variables).toEqual({ [`${type}_label_3`]: '' })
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

	test('expands ranges and skips part-numbered targets', () => {
		expect(changedTargets([1, '3-5', '7.5', 'x'])).toEqual([1, 3, 4, 5])
	})
})
