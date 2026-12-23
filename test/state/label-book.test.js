const { createHandlerContext } = require('../support/handler-context')

describe('LabelBook', () => {
	test('drops targets that are gone from the show', () => {
		const { labels, variables } = createHandlerContext()
		labels.found('group', '1', 'Front')
		labels.found('group', '2', 'Back')
		labels.counted('group', 1)
		expect(variables.group_label_2).toBe('Back')

		labels.found('group', '1', 'Front')
		expect(variables).toEqual({ group_label_1: 'Front', group_label_2: '' })
		expect(labels.targets()).toEqual([{ type: 'group', number: '1' }])
	})

	test('drops everything when the list is empty', () => {
		const { labels, variables, client } = createHandlerContext()
		labels.found('cp', '4', 'Red')
		labels.counted('cp', 0)
		expect(variables).toEqual({ cp_label_4: '' })
		expect(client.requestByIndex).not.toHaveBeenCalled()
	})

	test('asks for built-in effects the list left out', () => {
		const { labels, client } = createHandlerContext()
		labels.counted('fx', 2)
		labels.found('fx', '40', '')
		labels.found('fx', '901', 'Circle')
		expect(client.requestLabel).toHaveBeenCalledTimes(17)
		expect(client.requestLabel).not.toHaveBeenCalledWith('fx', 901)
	})

	test('sorts targets by number', () => {
		const { labels } = createHandlerContext()
		for (const number of ['10', '2', '2.5']) labels.found('group', number, 'x')
		expect(labels.targets().map(({ number }) => number)).toEqual(['2', '2.5', '10'])
	})

	test('says when a target outside the setting comes or goes, but not when its label changes', () => {
		const { labels, onListChanged } = createHandlerContext({ num_labels: 10 })
		labels.found('group', '3', 'Inside')
		expect(onListChanged).not.toHaveBeenCalled()

		labels.found('group', '3.5', 'Decimal')
		labels.found('group', '3.5', 'Renamed')
		expect(onListChanged).toHaveBeenCalledTimes(1)
		labels.missing('group', '3.5')
		labels.missing('group', '3.5')
		expect(onListChanged).toHaveBeenCalledTimes(2)
	})
})
