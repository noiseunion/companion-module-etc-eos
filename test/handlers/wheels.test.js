const { createHandlerContext } = require('../support/handler-context')

describe('wheels', () => {
	beforeEach(() => jest.useFakeTimers())
	afterEach(() => jest.useRealTimers())

	test('updates a named parameter straight away', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/wheel/1', 'Intens [100]', 1, 100)
		expect(variables).toEqual({ enc_intensity_stringval: '100', enc_intensity_floatval: '100.000' })
	})

	test('ignores case in parameter names', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/wheel/1', 'CIE X [0.31]', 3, 0.31)
		expect(variables.enc_cie_x_stringval).toBe('0.31')
	})

	test('groups wheels once they stop arriving', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/wheel/1', 'Pan [10]', 2, 10)
		jest.advanceTimersByTime(80)
		receive('/eos/out/active/wheel/2', 'Tilt [20]', 2, 20)
		jest.advanceTimersByTime(80)
		expect(variables).not.toHaveProperty('cat2_wheel_count')
		jest.advanceTimersByTime(20)
		expect(variables).toMatchObject({ cat2_wheel_count: 2, cat2_wheel_2_label: 'Tilt' })
	})

	test('ignores wheel 0', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/wheel/0', '', 0, 0)
		jest.runAllTimers()
		expect(variables).toEqual({})
	})
})
