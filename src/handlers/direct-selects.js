/** Follows the banks of direct selects we've opened. */
function registerDirectSelects(router, { directSelects }) {
	router.on(/^\/eos\/out\/ds\/(\d+)$/, ({ params: [bank], values: [title = ''] }) =>
		directSelects.titled(Number(bank), title),
	)

	router.on(/^\/eos\/out\/ds\/(\d+)\/(\d+)$/, ({ params: [bank, button], values: [text = '', number = ''] }) =>
		directSelects.buttonChanged(Number(bank), Number(button), text, String(number)),
	)
}

module.exports = { registerDirectSelects }
