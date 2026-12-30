// The extension for Visual Studio Code uses the same file.
import grammar from '../../vscode/syntaxes/layia.tmLanguage.json'

const { patterns, repository, scopeName } = grammar

/**
 * The language of `.layia` files for Shiki.
 *
 * Load `css` as well to highlight the CSS in `style { }`.
 *
 * @example
 * import layia from '@layia/shiki'
 * import { createHighlighter } from 'shiki'
 *
 * const highlighter = await createHighlighter({ langs: ['css', layia], themes: ['github-light'] })
 * highlighter.codeToHtml('floor 1', { lang: 'layia', theme: 'github-light' })
 */
export default {
  name: 'layia',
  displayName: 'Layia',
  scopeName,
  // Shiki refuses a language whose `embeddedLangs` are not loaded, but not one with these.
  embeddedLangsLazy: ['css'],
  patterns,
  repository,
}
