const { createHandlerContext } = require('../support/handler-context')

// In the order Eos 3.3.10 sends them: level, range, then name.
function sayFader({ receive }, fader, name, level) {
	receive(`/eos/fader/99/${fader}`, level)
	receive(`/eos/out/fader/range/99/${fader}`, 0, 100)
	receive(`/eos/out/fader/99/${fader}/name`, name)
}

describe('faders', () => {
	test.each([
		['S 1 House Lights', 'sub_level_1'],
		['S 12', 'sub_level_12'],
		['S 7.5 Specials', 'sub_level_7.5'],
	])('reads the level of "%s"', (name, id) => {
		const context = createHandlerContext()
		sayFader(context, 3, name, 0.754)
		expect(context.variables).toEqual({ [id]: 75 })
	})

	test.each(['Global FX', 'IP 1 Warm', '', undefined])('ignores a fader named %p', (name) => {
		const context = createHandlerContext()
		sayFader(context, 3, name, 0.5)
		expect(context.variables).toEqual({})
	})

	test('ignores other banks', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/fader/1/3', 0.5)
		receive('/eos/out/fader/1/3/name', 'S 1 House Lights')
		expect(variables).toEqual({})
	})

	test('follows a fader as it moves', () => {
		const context = createHandlerContext()
		sayFader(context, 1, 'S 1 House Lights', 0)
		context.receive('/eos/fader/99/1', 1)
		expect(context.variables).toEqual({ sub_level_1: 100 })
	})

	test('clears the level when a submaster leaves its fader', () => {
		const context = createHandlerContext()
		sayFader(context, 1, 'S 1 House Lights', 0.5)
		sayFader(context, 1, 'S 2 FOH', 0.5)
		expect(context.variables).toEqual({ sub_level_1: '', sub_level_2: 50 })
	})

	test('waits for a level before saying anything', () => {
		const { receive, variables } = createHandlerContext()
		receive('/eos/out/fader/99/1/name', 'S 1 House Lights')
		expect(variables).toEqual({})
	})

	test('only publishes levels that changed', () => {
		const context = createHandlerContext()
		sayFader(context, 1, 'S 1 House Lights', 0.5)
		const publish = jest.spyOn(context.store, 'publish')
		sayFader(context, 1, 'S 1 House Lights', 0.5)
		expect(publish).not.toHaveBeenCalled()
	})
})
