/** The values that differ between two sets of variables. Variables that are gone become blank. */
function changedValues(before, after) {
	const gone = Object.keys(before).filter((id) => !(id in after))
	const changed = Object.entries(after).filter(([id, value]) => before[id] !== value)
	return { ...Object.fromEntries(gone.map((id) => [id, ''])), ...Object.fromEntries(changed) }
}

module.exports = { changedValues }
