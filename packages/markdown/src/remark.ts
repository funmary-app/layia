import { dirname, resolve } from 'node:path'
import type { Code, Nodes, Root, RootContent } from 'mdast'
import type { VFile } from 'vfile'
import { BlockError, drawBlock, isDrawn } from './draw-block'

/**
 * Replaces `layia` code blocks with drawings, one image for each floor.
 *
 * A mistake in a map stops the processing with its place in the Markdown file. Warnings become messages of the file.
 *
 * @example
 * import remarkLayia from '@layia/markdown/remark'
 * import remarkParse from 'remark-parse'
 * import { unified } from 'unified'
 *
 * unified().use(remarkParse).use(remarkLayia)
 */
export default function remarkLayia() {
  return (tree: Root, file: VFile) => {
    const folder = dirname(resolve(file.cwd, file.path ?? 'index.md'))

    const replace = (code: Code) => {
      const placeOf = (line: number) =>
        code.position && { line: code.position.start.line + line, column: 1 }
      try {
        const { element, warnings } = drawBlock(code.value, code.meta ?? '', folder)
        for (const { line, message } of warnings) {
          file.message(message, { place: placeOf(line), source: 'layia' })
        }
        const { tagName, properties, children } = element
        // It is no node of Markdown, and `data` says what it becomes in HTML.
        return {
          type: 'layia',
          data: { hName: tagName, hProperties: properties, hChildren: children },
          position: code.position,
        } as unknown as RootContent
      } catch (error) {
        if (!(error instanceof BlockError)) throw error
        return file.fail(error.message, { place: placeOf(error.line), source: 'layia' })
      }
    }

    const visit = (node: Nodes) => {
      if (!('children' in node)) return
      const children: Nodes[] = node.children
      for (const [index, child] of children.entries()) {
        if (child.type === 'code' && isDrawn(child.lang ?? '', child.meta ?? '')) {
          children[index] = replace(child)
        } else visit(child)
      }
    }
    visit(tree)
  }
}
