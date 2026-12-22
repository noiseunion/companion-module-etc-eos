const { WheelBank } = require('../../src/state/wheel-bank')

const wheel = (label, category) => ({ label, category, stringValue: '1', floatValue: '1.000' })

test('groups wheels by category, in wheel order', () => {
	const bank = new WheelBank()
	bank.set(10, wheel('Blue', 3))
	bank.set(2, wheel('Red', 3))
	bank.set(5, wheel('Pan', 2))

	expect(bank.toVariables()).toMatchObject({
		cat2_wheel_count: 1,
		cat2_wheel_1_label: 'Pan',
		cat3_wheel_count: 2,
		cat3_wheel_1_label: 'Red',
		cat3_wheel_2_label: 'Blue',
		cat4_wheel_count: 0,
	})
})

test('names wheels the way OSC paths do', () => {
	const bank = new WheelBank()
	bank.set(1, wheel('Gobo Ind/Spd', 4))
	expect(bank.toVariables().cat4_wheel_1_oscname).toBe('gobo_ind\\spd')
})

test('forgets wheels when cleared', () => {
	const bank = new WheelBank()
	bank.set(1, wheel('Pan', 2))
	bank.clear()
	expect(bank.toVariables().cat2_wheel_count).toBe(0)
})
