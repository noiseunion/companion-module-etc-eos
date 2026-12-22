/** Tracks the hue and saturation of the selected channels. */
function registerColor(router, { store }) {
	router.on('/eos/out/color/hs', ({ values }) => {
		if (values.length < 2) return
		const [hue, saturation] = values.map((value) => Number(value).toFixed(3))

		store.publish({
			hue,
			saturation,
			enc_hue_floatval: hue,
			enc_hue_stringval: hue,
			enc_saturation_floatval: saturation,
			enc_saturation_stringval: saturation,
			enc_saturationv2_floatval: saturation,
			enc_saturationv2_stringval: saturation,
		})
	})
}

module.exports = { registerColor }
