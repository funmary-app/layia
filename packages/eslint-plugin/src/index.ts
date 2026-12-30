import type { ESLint, Linter } from 'eslint'
import { version } from '../package.json'
import { language } from './language'
import { validImport, warningRules } from './rules'

/**
 * Reports the errors and warnings of `layia check`.
 *
 * @example
 * // eslint.config.js
 * import layia from '@layia/eslint-plugin'
 *
 * export default [layia.configs.recommended]
 */
const plugin = {
  meta: { name: '@layia/eslint-plugin', version, namespace: 'layia' },
  languages: { layia: language as unknown as NonNullable<ESLint.Plugin['languages']>[string] },
  rules: { ...warningRules, 'valid-import': validImport },
  configs: {
    recommended: {
      name: 'layia/recommended',
      files: ['**/*.layia'],
      language: 'layia/layia',
      rules: Object.fromEntries(
        Object.keys(warningRules).map((code) => [`layia/${code}`, 'error']),
      ),
    } as Linter.Config,
  },
} satisfies ESLint.Plugin

plugin.configs.recommended.plugins = { layia: plugin }

export default plugin
