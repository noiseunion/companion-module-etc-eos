/** Resolves once the condition is true, or rejects after a second. */
async function waitFor(condition) {
	const deadline = Date.now() + 1000
	while (!condition()) {
		if (Date.now() > deadline) throw new Error(`Timed out waiting for: ${condition}`)
		await new Promise((resolve) => setTimeout(resolve, 5))
	}
}

module.exports = { waitFor }
