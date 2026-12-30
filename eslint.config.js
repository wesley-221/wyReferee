const tsPlugin = require('@typescript-eslint/eslint-plugin');
const tsParser = require('@typescript-eslint/parser');
const angular = require('angular-eslint');

module.exports = [
	{
		ignores: [
			'app/**/*', // ignore nodeJs files
			'dist/**/*',
			'release/**/*'
		]
	},
	{
		linterOptions: {
			reportUnusedDisableDirectives: 'off'
		}
	},
	...tsPlugin.configs['flat/recommended-type-checked'].map(config => ({ ...config, files: ['**/*.ts'] })),
	...angular.configs.tsRecommended.map(config => ({ ...config, files: ['**/*.ts'] })),
	...angular.configs.templateRecommended.map(config => ({ ...config, files: ['**/*.html'] })),
	{
		files: ['**/*.ts'],
		languageOptions: {
			parser: tsParser,
			parserOptions: {
				project: [
					'./tsconfig.electron.json',
					'./src/tsconfig.app.json',
					'./src/tsconfig.spec.json'
				],
				tsconfigRootDir: __dirname
			}
		},
		processor: angular.processInlineTemplates,
		rules: {
			'@angular-eslint/directive-selector': 0,
			'@angular-eslint/prefer-standalone': 0,
			'@angular-eslint/prefer-inject': 0,
			'@angular-eslint/prefer-on-push-component-change-detection': 0,
			'@angular-eslint/component-selector': [
				'error',
				{
					type: 'element',
					prefix: 'app',
					style: 'kebab-case'
				}
			],
			'@typescript-eslint/naming-convention': 0,
			'@typescript-eslint/no-unsafe-call': 0,
			'@typescript-eslint/no-unsafe-member-access': 0,
			'@typescript-eslint/no-unsafe-assignment': 0,
			'@typescript-eslint/no-unsafe-argument': 0,
			'@typescript-eslint/no-unsafe-return': 0,
			'@typescript-eslint/require-await': 0,
			'@typescript-eslint/no-misused-promises': 0,
			'@typescript-eslint/no-for-in-array': 0,
			'@typescript-eslint/no-floating-promises': 0,
			'@typescript-eslint/unbound-method': 0,
			'@typescript-eslint/restrict-plus-operands': 0,
			'@typescript-eslint/no-explicit-any': 0,
			'@typescript-eslint/no-empty-function': 0,
			'@typescript-eslint/no-unused-vars': [
				'warn',
				{
					varsIgnorePattern: '^_',
					argsIgnorePattern: '^_',
					caughtErrorsIgnorePattern: '^_'
				}
			],
			'@angular-eslint/no-empty-lifecycle-method': 0,
			'eqeqeq': 0,
			'max-len': 0,
			'object-shorthand': 0,
			'guard-for-in': 0,
			'no-bitwise': 0,
			'radix': 0
		}
	}
];
