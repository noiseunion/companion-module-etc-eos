// Eos sends "House Lights [1]", or just "1" when it has no label.
const LABELED = /^(.*) \[[^\]]*\]$/s
// "Groups [1 - flexi]" is page 1.
const TITLE = /^(.*) \[(\d+)[^\]]*\]$/

const variableId = (bank, name) => `ds_${bank}_${name}`

/**
 * Banks of direct selects, made for Companion. They're separate from the ones on the Eos screen.
 *
 * Eos sends the whole bank when it's opened, when the page changes, and when anything on it is edited.
 */
class DirectSelects {
	/** @param onBankChanged  Called when a bank gains or loses buttons, before their values are published. */
	constructor({ client, store, onBankChanged }) {
		this.client = client
		this.store = store
		this.onBankChanged = onBankChanged
		this.banks = new Map()
	}

	open(bank, { type, count, flexi }) {
		const hadSameSize = this.banks.get(bank)?.count === count
		this.banks.set(bank, { type, count, flexi, values: blankValues(bank, count) })
		if (!hadSameSize) this.onBankChanged()
		this.store.publish(this.banks.get(bank).values)
		this.client.openDirectSelects(bank, { type, count, flexi })
	}

	/** Eos forgets the banks after a reset. They go back to page 1. */
	reopenAll() {
		for (const [bank, { type, count, flexi }] of this.banks) {
			this.client.openDirectSelects(bank, { type, count, flexi })
		}
	}

	titled(bank, title) {
		const [, name = title, page = ''] = title.match(TITLE) ?? []
		this.update(bank, { [variableId(bank, 'name')]: name, [variableId(bank, 'page')]: page })
	}

	/** An empty button has no text, though Eos does say which number it would record to. */
	buttonChanged(bank, button, text, number) {
		if (button > (this.banks.get(bank)?.count ?? 0)) return
		this.update(bank, {
			[variableId(bank, `${button}_label`)]: text.match(LABELED)?.[1] ?? '',
			[variableId(bank, `${button}_number`)]: text ? number : '',
		})
	}

	/** Banks opened some other way, such as by a custom OSC button, are left alone. */
	update(bank, values) {
		if (!this.banks.has(bank)) return
		Object.assign(this.banks.get(bank).values, values)
		this.store.publish(values)
	}

	/** The number of buttons in each open bank, as [bank, count] pairs. */
	sizes() {
		return [...this.banks].map(([bank, { count }]) => [bank, count])
	}

	toVariables() {
		return Object.assign({}, ...[...this.banks.values()].map(({ values }) => values))
	}
}

const buttonsTo = (count) => Array.from({ length: count }, (_, index) => index + 1)

function blankValues(bank, count) {
	const names = ['name', 'page', ...buttonsTo(count).flatMap((button) => [`${button}_label`, `${button}_number`])]
	return Object.fromEntries(names.map((name) => [variableId(bank, name), '']))
}

module.exports = { DirectSelects, variableId }
