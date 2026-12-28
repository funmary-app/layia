import * as vscode from 'vscode'
import { format, LayiaError, parse, type Room } from '../../../npm'
import { wrapFloorFile } from '../../../npm/floor-file'
import { lineRange, resolvePath } from './documents'
import { type Scan, scan } from './scan'
import { findKindsAndIds, warningCodes } from './words'

const ifReadable = <T>(read: () => T): T | undefined => {
  try {
    return read()
  } catch (error) {
    if (error instanceof LayiaError) return undefined
    throw error
  }
}

const formatter: vscode.DocumentFormattingEditProvider = {
  provideDocumentFormattingEdits: (document) => {
    const text = document.getText()
    const formatted = ifReadable(() => format(text))
    if (formatted === undefined || formatted === text) return []
    const end = document.lineAt(document.lineCount - 1).range.end
    return [vscode.TextEdit.replace(new vscode.Range(0, 0, end.line, end.character), formatted)]
  },
}

const completion: vscode.CompletionItemProvider = {
  provideCompletionItems: (document, position) => {
    const text = document.getText()
    const found = scan(text)
    const offset = document.offsetAt(position)
    if (found.styles.some(({ start, end }) => start <= offset && offset <= end)) return []
    const before = document.lineAt(position).text.slice(0, position.character)
    const { Class, Constant, EnumMember } = vscode.CompletionItemKind
    const toItem = (kind: vscode.CompletionItemKind) => (name: string) =>
      new vscode.CompletionItem(name, kind)
    if (/\ballow:[^{};]*["'][a-z-]*$/.test(before)) {
      return Object.entries(warningCodes).map(([code, detail]) => {
        const item = new vscode.CompletionItem(code, EnumMember)
        item.detail = detail
        return item
      })
    }
    const { kinds, ids } = findKindsAndIds(found)
    if (/\s\.[a-z0-9-]*$/.test(before)) return kinds.map(toItem(Class))
    if (/\s[A-Za-z0-9-]*#[a-z0-9-]*$/.test(before)) return ids.map(toItem(Constant))
    return []
  },
}

const links: vscode.DocumentLinkProvider = {
  provideDocumentLinks: (document) =>
    [...document.getText().matchAll(/\b(?:from\s+|link:\s*)(["'])([^"'{}\\\n]+)\1/g)].map(
      (match) => {
        const [whole, , path = ''] = match
        const end = match.index + whole.length - 1
        const range = new vscode.Range(
          document.positionAt(end - path.length),
          document.positionAt(end),
        )
        return new vscode.DocumentLink(range, resolvePath(document.uri, path))
      },
    ),
}

const symbols: vscode.DocumentSymbolProvider = {
  provideDocumentSymbols: (document) => {
    const text = document.getText()
    const { blocks } = scan(text)
    const wrapped = wrapFloorFile(text)
    const { source, files } = wrapped ?? withoutFloorFiles(text)
    const floors = ifReadable(() => parse(source, files))?.floors ?? []
    const rooms = (all: Room[], outer?: vscode.Range): vscode.DocumentSymbol[] =>
      all.map(({ name, id, kinds, line, rooms: inner }) => {
        const range = blockRange(document, blocks, line, outer)
        const label = name || (id ? `#${id}` : kinds.map((kind) => `.${kind}`).join(' ')) || '[]'
        const symbol = new vscode.DocumentSymbol(
          label,
          name && id ? `#${id}` : '',
          vscode.SymbolKind.Field,
          range,
          lineRange(document, line).intersection(range) ?? range,
        )
        symbol.children = rooms(inner, range)
        return symbol
      })
    if (wrapped) return rooms(floors[0]?.rooms ?? [])
    return floors.map(({ label, name, line, file, rooms: inner }) => {
      const range = blockRange(document, blocks, line)
      const selection = lineRange(document, line).intersection(range) ?? range
      const { Namespace } = vscode.SymbolKind
      const symbol = new vscode.DocumentSymbol(label, name ?? '', Namespace, range, selection)
      if (file === undefined) symbol.children = rooms(inner, range)
      return symbol
    })
  },
}

/** The outline of an editor only shows one file, so the files of floors count as empty. */
const withoutFloorFiles = (source: string) => {
  const paths = [...source.matchAll(/\bfrom\s+["']([^"'\\\n]+)["']/g)].map(([, path = '']) => path)
  const labels = [...source.matchAll(/^\s*floor\s+(\S+)/gm)].map(([, label = '']) => label)
  const names = paths.flatMap((path) =>
    path.includes('{floor}') ? labels.map((label) => path.replaceAll('{floor}', label)) : [path],
  )
  return { source, files: new Map(names.map((path) => [path, 'format: 0'])) }
}

/** Returns the range from the start of a line to the end of the block that starts on it. */
const blockRange = (
  document: vscode.TextDocument,
  blocks: Scan['blocks'],
  line: number,
  outer?: vscode.Range,
) => {
  const own = lineRange(document, line)
  const from = document.offsetAt(own.start)
  const to = document.offsetAt(own.end)
  const block = blocks.findLast(({ start }) => from <= start && start <= to)
  const range = block ? own.with({ end: document.positionAt(block.end) }) : own
  return outer?.intersection(range) ?? range
}

export const registerLanguage = (): vscode.Disposable =>
  vscode.Disposable.from(
    vscode.languages.registerDocumentFormattingEditProvider('layia', formatter),
    vscode.languages.registerCompletionItemProvider('layia', completion, '.', '#', '"'),
    vscode.languages.registerDocumentLinkProvider('layia', links),
    vscode.languages.registerDocumentSymbolProvider('layia', symbols),
  )
