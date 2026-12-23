const { Regex } = require('@companion-module/base')
const { DIRECT_SELECT_TYPES, MAX_DIRECT_SELECTS } = require('../../constants')
const { textOption, buttonStateOption } = require('../options')

const numberOption = (id, label, overrides) => textOption(id, label, { regex: Regex.NUMBER, ...overrides })
const bankOption = () => numberOption('bank', 'Bank', { tooltip: 'Use a different one for each set of buttons.' })

async function readNumber(context, value) {
	const number = parseInt(await context.parseVariablesInString(String(value)), 10)
	return number > 0 ? number : undefined
}

/** Actions that show Eos's direct selects on Companion buttons. */
function directSelectActions(client, directSelects) {
	return {
		ds_open: {
			name: 'Direct Selects: Open',
			description: 'Fills the ds_ variables with a page of targets.',
			options: [
				bankOption(),
				{
					id: 'type',
					type: 'dropdown',
					label: 'Show',
					default: 'group',
					choices: Object.entries(DIRECT_SELECT_TYPES).map(([id, label]) => ({ id, label })),
				},
				numberOption('count', 'Number of buttons', { default: '20' }),
				{
					id: 'flexi',
					type: 'checkbox',
					label: 'Flexi',
					default: true,
					tooltip: 'Leave out empty numbers, apart from one after each gap.',
				},
			],
			callback: async ({ options }, context) => {
				const bank = await readNumber(context, options.bank)
				const count = await readNumber(context, options.count)
				if (!bank || !count) return
				directSelects.open(bank, {
					type: options.type,
					count: Math.min(count, MAX_DIRECT_SELECTS),
					flexi: Boolean(options.flexi),
				})
			},
		},

		ds_page: {
			name: 'Direct Selects: Change Page',
			options: [
				bankOption(),
				{
					id: 'direction',
					type: 'dropdown',
					label: 'Go to',
					default: 'next',
					choices: [
						{ id: 'next', label: 'Next page' },
						{ id: 'previous', label: 'Previous page' },
					],
				},
			],
			callback: async ({ options }, context) => {
				const bank = await readNumber(context, options.bank)
				if (bank) client.pageDirectSelects(bank, options.direction === 'previous' ? -1 : 1)
			},
		},

		ds_press: {
			name: 'Direct Selects: Press Button',
			options: [bankOption(), numberOption('number', 'Button'), buttonStateOption()],
			callback: async ({ options }, context) => {
				const bank = await readNumber(context, options.bank)
				const button = await readNumber(context, options.number)
				if (bank && button) client.pressDirectSelect(bank, button, options.button)
			},
		},
	}
}

module.exports = { directSelectActions }
