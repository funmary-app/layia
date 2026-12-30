import * as vscode from 'vscode'
import type { Suggestion, Suggestions } from '../../language-server/src/completion'
import { tryToListFiles } from '../../language-server/src/incomplete'
import type { ReadFile } from '../../language-server/src/sources'

export const isLayia = ({ languageId }: vscode.TextDocument) => languageId === 'layia'

export const resolvePath = (uri: vscode.Uri, path: string) => vscode.Uri.joinPath(uri, '..', path)

export const isSameFile = (one: vscode.Uri, other: vscode.Uri) =>
  one.toString() === other.toString()

/** Reads a file with the changes that are not saved yet. */
export const readText = async (uri: vscode.Uri) => {
  const open = vscode.workspace.textDocuments.find((other) => isSameFile(other.uri, uri))
  if (open) return open.getText()
  try {
    return new TextDecoder().decode(await vscode.workspace.fs.readFile(uri))
  } catch {
    return undefined
  }
}

/** Calls `onChange` when a file of a map is created, changed, or deleted, also by another program. */
export const watchFiles = (onChange: (uri: vscode.Uri) => void): vscode.Disposable => {
  const watcher = vscode.workspace.createFileSystemWatcher('**/*.{layia,css}')
  return vscode.Disposable.from(
    watcher,
    watcher.onDidCreate(onChange),
    watcher.onDidChange(onChange),
    watcher.onDidDelete(onChange),
  )
}

export const readerFor =
  (uri: vscode.Uri): ReadFile =>
  (path) =>
    readText(resolvePath(uri, path))

export const listFilesOf = (uri: vscode.Uri, text: string) =>
  tryToListFiles(text).map((path) => ({ path, uri: resolvePath(uri, path) }))

/** Finds the buildings in the workspace that a file belongs to. */
export const findBuildingsOf = async (file: vscode.Uri) => {
  const candidates = await vscode.workspace.findFiles('**/*.layia', '**/node_modules/**', 500)
  const buildings = await Promise.all(
    candidates.map(async (uri) => {
      const text = (await readText(uri)) ?? ''
      const names = listFilesOf(uri, text).some((other) => isSameFile(other.uri, file))
      return names ? [{ uri, text }] : []
    }),
  )
  return buildings.flat()
}

export const lineRange = (document: vscode.TextDocument, line: number) => {
  const { range, firstNonWhitespaceCharacterIndex } = document.lineAt(
    Math.min(Math.max(line - 1, 0), document.lineCount - 1),
  )
  return range.with(range.start.with({ character: firstNonWhitespaceCharacterIndex }))
}

const itemKinds: Record<Suggestion['type'], keyof typeof vscode.CompletionItemKind> = {
  kind: 'Class',
  id: 'Constant',
  variable: 'Variable',
  warning: 'EnumMember',
}

export const toItems = ({ length, items }: Suggestions, position: vscode.Position) =>
  items.map(({ name, type, detail }) => {
    const item = new vscode.CompletionItem(name, vscode.CompletionItemKind[itemKinds[type]])
    item.range = new vscode.Range(position.translate(0, -length), position)
    // The names of the map come before those that the editor suggests for all CSS.
    item.sortText = `0${name}`
    if (detail) item.detail = detail
    return item
  })
