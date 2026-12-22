import { generateEslintConfig } from '@companion-module/tools/eslint/config.mjs'
import globals from 'globals'

const config = await generateEslintConfig({
	commonRules: {
		// Keep each file and function to one job.
		complexity: ['error', 8],
		'max-depth': ['error', 3],
		'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
		eqeqeq: ['error', 'always', { null: 'ignore' }],
		'no-var': 'error',
		'prefer-const': 'error',
	},
})

export default [
	{ ignores: ['coverage/**'] },
	...config,
	{
		files: ['test/**/*.js'],
		languageOptions: { globals: globals.jest },
	},
]
