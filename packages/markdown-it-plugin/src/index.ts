import { dirname } from 'node:path'
import { BlockError, drawBlock, type Element, isDrawn } from '../../remark-plugin/src/draw-block'

type Token = { info: string; content: string; map: [start: number, end: number] | null }

// biome-ignore lint/suspicious/noExplicitAny: the types of markdown-it are in different packages, depending on its version
type Any = any

type MarkdownIt = {
  renderer: {
    rules: {
      fence?:
        | ((tokens: Any[], index: number, options: Any, env: Any, self: Any) => string)
        | undefined
    }
  }
}

const escapes = new Map([
  ['&', '&amp;'],
  ['<', '&lt;'],
  ['>', '&gt;'],
  ['"', '&quot;'],
  // VitePress compiles the result with Vue, which would run the code in {{ }}.
  ['{', '&#123;'],
])
const escapeHtml = (text: string) =>
  text.replace(/[&<>"{]/g, (character) => escapes.get(character) ?? character)

const toHtml = ({ tagName, properties, children }: Element): string => {
  const attributes = Object.entries(properties).map(
    ([name, value]) => ` ${name}="${escapeHtml(value)}"`,
  )
  const start = `<${tagName}${attributes.join('')}>`
  if (tagName === 'img') return start
  const content = children.map((child) =>
    child.type === 'text' ? escapeHtml(child.value) : toHtml(child),
  )
  return `${start}${content.join('')}</${tagName}>`
}

/**
 * Replaces `layia` code blocks with drawings, one image for each floor.
 *
 * Paths in a map start from the folder of `env.path`, which VitePress sets, or from the current folder. A mistake in a map throws an error, and warnings appear on the console.
 *
 * @example
 * import markdownItLayia from '@layia/markdown-it-plugin'
 * import markdownIt from 'markdown-it'
 *
 * markdownIt().use(markdownItLayia).render(text)
 */
export default function markdownItLayia({ renderer }: MarkdownIt) {
  const showCode = renderer.rules.fence
  renderer.rules.fence = (tokens, index, options, env, self) => {
    const token: Token = tokens[index]
    const [, language = '', meta = ''] = /^\s*(\S*)\s*(.*)$/s.exec(token.info) ?? []
    if (!isDrawn(language, meta)) return showCode?.(tokens, index, options, env, self) ?? ''

    const path: string | undefined = env?.path
    const describe = ({ line, message }: { line: number; message: string }) =>
      `${path ?? 'layia'}:${(token.map?.[0] ?? 0) + 1 + line}: ${message}`
    try {
      const folder = path === undefined ? '.' : dirname(path)
      const { element, warnings } = drawBlock(token.content, meta, folder)
      for (const warning of warnings) console.warn(describe(warning))
      return `${toHtml(element)}\n`
    } catch (error) {
      if (!(error instanceof BlockError)) throw error
      throw new Error(describe(error), { cause: error })
    }
  }
}
