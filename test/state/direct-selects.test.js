const { createHandlerContext } = require('../support/handler-context')

const groups = { type: 'group', count: 3, flexi: true }

describe('DirectSelects', () => {
	test('shows what Eos puts on each button', () => {
		const { directSelects, receive, client, variables } = createHandlerContext()
		directSelects.open(1, groups)
		expect(client.openDirectSelects).toHaveBeenCalledWith(1, groups)

		// As sent by Eos 3.3.11.
		receive('/eos/out/ds/1/1', 'Jets [6.1]', '6.1')
		receive('/eos/out/ds/1/2', '15', '15')
		receive('/eos/out/ds/1/3', '', '16')
		receive('/eos/out/ds/1', 'Groups [2 - flexi]')
		expect(variables).toEqual({
			ds_1_name: 'Groups',
			ds_1_page: '2',
			ds_1_1_label: 'Jets',
			ds_1_1_number: '6.1',
			ds_1_2_label: '',
			ds_1_2_number: '15',
			ds_1_3_label: '',
			ds_1_3_number: '',
		})
	})

	test('keeps brackets that are part of a label', () => {
		const { directSelects, receive, variables } = createHandlerContext()
		directSelects.open(1, groups)
		receive('/eos/out/ds/1/1', 'Front [warm] [1]', '1')
		expect(variables.ds_1_1_label).toBe('Front [warm]')
	})

	test('reads a title without the word flexi', () => {
		const { directSelects, receive, variables } = createHandlerContext()
		directSelects.open(1, { ...groups, flexi: false })
		receive('/eos/out/ds/1', 'Color Palettes [12]')
		expect(variables).toMatchObject({ ds_1_name: 'Color Palettes', ds_1_page: '12' })
	})

	test('shows a title as it is when it has no page number', () => {
		const { directSelects, receive, variables } = createHandlerContext()
		directSelects.open(1, groups)
		receive('/eos/out/ds/1', 'Groups')
		expect(variables).toMatchObject({ ds_1_name: 'Groups', ds_1_page: '' })
	})

	test('blanks whatever Eos leaves out', () => {
		const { directSelects, receive, variables } = createHandlerContext()
		directSelects.open(1, groups)
		receive('/eos/out/ds/1/1', 'Jets [3]', '3')
		receive('/eos/out/ds/1', 'Groups [1]')
		receive('/eos/out/ds/1/1')
		receive('/eos/out/ds/1')
		expect(variables).toMatchObject({ ds_1_1_label: '', ds_1_1_number: '', ds_1_name: '', ds_1_page: '' })
	})

	test('clears the old buttons while waiting for new ones', () => {
		const { directSelects, receive, variables } = createHandlerContext()
		directSelects.open(1, groups)
		receive('/eos/out/ds/1/1', 'Jets [3]', '3')
		directSelects.open(1, { ...groups, type: 'sub' })
		expect(variables.ds_1_1_label).toBe('')
	})

	test('only says a bank has changed when its size does', () => {
		const { directSelects, onBankChanged } = createHandlerContext()
		directSelects.open(1, groups)
		directSelects.open(1, { ...groups, type: 'sub' })
		expect(onBankChanged).toHaveBeenCalledTimes(1)
		directSelects.open(1, { ...groups, count: 2 })
		directSelects.open(2, groups)
		expect(onBankChanged).toHaveBeenCalledTimes(3)
		expect(directSelects.sizes()).toEqual([
			[1, 2],
			[2, 3],
		])
	})

	test('ignores banks and buttons it did not ask for', () => {
		const { directSelects, receive, variables } = createHandlerContext()
		receive('/eos/out/ds/5/1', 'Jets [3]', '3')
		receive('/eos/out/ds/5', 'Groups [1]')
		expect(variables).toEqual({})

		directSelects.open(1, groups)
		receive('/eos/out/ds/1/4', 'Office [4]', '4')
		expect(variables).not.toHaveProperty('ds_1_4_label')
	})

	test('opens every bank again after a reset', () => {
		const { directSelects, client } = createHandlerContext()
		directSelects.open(1, groups)
		directSelects.open(2, { type: 'cp', count: 8, flexi: false })
		client.openDirectSelects.mockClear()
		directSelects.reopenAll()
		expect(client.openDirectSelects.mock.calls).toEqual([
			[1, groups],
			[2, { type: 'cp', count: 8, flexi: false }],
		])
	})
})
