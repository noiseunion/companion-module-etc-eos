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
		expect(client.requestLabel).not.toHaveBeenCalledWith('fx', '901')
	})

	test('sorts targets by number', () => {
		const { labels } = createHandlerContext()
		for (const number of ['10', '2', '2.5']) labels.found('group', number, 'x')
		expect(labels.targets().map(({ number }) => number)).toEqual(['2', '2.5', '10'])
	})

	test('says when a target comes or goes, but not when its label changes', () => {
		const { labels, onListChanged } = createHandlerContext()
		labels.found('group', '3.5', 'Decimal')
		labels.found('group', '3.5', 'Renamed')
		expect(onListChanged).toHaveBeenCalledTimes(1)
		labels.missing('group', '3.5')
		labels.missing('group', '3.5')
		expect(onListChanged).toHaveBeenCalledTimes(2)
	})

	test('keeps built-in effects while asking for them again', () => {
		const { labels, variables } = createHandlerContext()
		labels.found('fx', '901', 'Circle')
		labels.counted('fx', 0)
		expect(variables.fx_label_901).toBe('Circle')
	})

	describe('with a limit', () => {
		test('only asks for that many', () => {
			const { labels, client } = createHandlerContext({ num_labels: 2 })
			labels.counted('group', 50)
			expect(client.requestByIndex.mock.calls).toEqual([
				['group', 0],
				['group', 1],
			])
		})

		test('drops a target pushed past it by a new one', () => {
			const { labels } = createHandlerContext({ num_labels: 2 })
			for (const numbers of [
				['1', '3'],
				['1', '2'],
			]) {
				labels.counted('group', 5)
				numbers.forEach((number) => labels.found('group', number, 'x'))
			}
			expect(labels.numbers('group')).toEqual(['1', '2'])
		})

		test('counts built-in effects towards it', () => {
			const { labels, client } = createHandlerContext({ num_labels: 3 })
			labels.counted('fx', 1)
			labels.found('fx', '1', 'Mine')
			expect(client.requestLabel.mock.calls).toEqual([
				['fx', '901'],
				['fx', '902'],
			])
		})

		test('of 0 tracks nothing', () => {
			const { labels, client } = createHandlerContext({ num_labels: 0 })
			labels.found('fx', '1', 'Mine')
			labels.counted('fx', 9)
			expect(client.requestByIndex).not.toHaveBeenCalled()
			expect(client.requestLabel).not.toHaveBeenCalled()
			expect(labels.targets()).toEqual([])
		})
	})
})
