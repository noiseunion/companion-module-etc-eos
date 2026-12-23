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

	test('still groups a wheel that has no variables of its own', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/wheel/1', 'Confetti [5]', 5, 5)
		expect(variables).toEqual({})
		jest.advanceTimersByTime(100)
		expect(variables).toMatchObject({ cat5_wheel_1_label: 'Confetti', cat5_wheel_1_stringval: '5' })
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

	describe('when the selection changes', () => {
		// As sent by Eos 3.3.10: changed wheels, then a nameless one for each that no longer applies.
		const settle = () => jest.advanceTimersByTime(100)
		const selectMover = ({ receive }) => {
			receive('/eos/out/active/wheel/1', 'Intens  [74]', 1, 74)
			receive('/eos/out/active/wheel/2', 'Pan  [-35]', 2, -34.5)
			receive('/eos/out/active/wheel/3', 'Zoom  [12]', 5, 12)
			settle()
		}

		test('replaces wheels, and blanks what the new fixture does not have', () => {
			const context = createHandlerContext()
			selectMover(context)
			context.receive('/eos/out/active/wheel/1', 'Intens  [0]', 1, 0)
			context.receive('/eos/out/active/wheel/2', 'Red  [100]', 3, 100)
			context.receive('/eos/out/active/wheel/3', '  [0]', 0, 0)
			settle()
			expect(context.variables).toMatchObject({
				enc_intensity_stringval: '0',
				enc_red_stringval: '100',
				enc_pan_stringval: '',
				enc_zoom_stringval: '',
				cat0_wheel_count: 0,
				cat2_wheel_count: 0,
				cat2_wheel_1_label: '',
				cat3_wheel_1_label: 'Red',
				cat5_wheel_count: 0,
			})
		})

		test('keeps wheels Eos does not mention, because they are the same', () => {
			const context = createHandlerContext()
			selectMover(context)
			context.receive('/eos/out/active/wheel/2', 'Pan  [90]', 2, 90)
			settle()
			expect(context.variables).toMatchObject({
				enc_pan_stringval: '90',
				enc_zoom_stringval: '12',
				cat5_wheel_count: 1,
			})
		})

		test('blanks everything when the selection is cleared', () => {
			const context = createHandlerContext()
			selectMover(context)
			for (const number of [1, 2, 3]) context.receive(`/eos/out/active/wheel/${number}`, '  [0]', 0, 0)
			settle()
			const shown = Object.entries(context.variables).filter(([, value]) => value !== '' && value !== 0)
			expect(shown).toEqual([])
		})
	})

	test('only publishes what changed', () => {
		const { receive, store } = createHandlerContext()
		receive('/eos/out/active/wheel/1', 'Pan  [10]', 2, 10)
		receive('/eos/out/active/wheel/2', 'Tilt  [20]', 2, 20)
		jest.advanceTimersByTime(100)
		const publish = jest.spyOn(store, 'publish')
		receive('/eos/out/active/wheel/1', 'Pan  [11]', 2, 11)
		jest.advanceTimersByTime(100)
		expect(publish.mock.calls.at(-1)[0]).toEqual({ cat2_wheel_1_stringval: '11', cat2_wheel_1_floatval: '11.000' })
	})

	test('ignores wheel 0', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/active/wheel/0', '', 0, 0)
		jest.runAllTimers()
		expect(variables).toEqual({})
	})
})
