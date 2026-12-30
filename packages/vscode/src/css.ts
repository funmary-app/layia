import * as vscode from 'vscode'
import { completeSelectors, isInCss, readCss } from '../../language-server/src/completion'
import { scan } from '../../language-server/src/scan'
import { findBuildingsOf, isLayia, listFilesOf, readText, toItems } from './documents'

const scheme = 'layia-css'

/** Opens the CSS of a document at its original positions, as a document that the CSS support of the editor can read. */
const openCss = async (document: vscode.TextDocument) => {
  const uri = vscode.Uri.from({
    scheme,
    path: `/${encodeURIComponent(document.uri.toString())}.css`,
    query: `${document.version}`,
  })
  // Some of the commands of the editor fail for a document that is not open yet.
  await vscode.workspace.openTextDocument(uri)
  return uri
}

const isPositionInCss = (document: vscode.TextDocument, position: vscode.Position) =>
  isInCss(scan(document.getText()), document.offsetAt(position))

const embedded: vscode.CompletionItemProvider = {
  provideCompletionItems: async (document, position, _, { triggerCharacter }) => {
    if (!isPositionInCss(document, position)) return []
    const text = document.getText()
    const before = document.lineAt(position).text.slice(0, position.character)
    const own = toItems(completeSelectors([text], readCss(text), before), position)
    const list = await vscode.commands.executeCommand<vscode.CompletionList>(
      'vscode.executeCompletionItemProvider',
      await openCss(document),
      position,
      triggerCharacter,
    )
    // The CSS support suggests the names that the CSS already has, too.
    const known = new Set(own.flatMap(({ label }) => [`.${label}`, `#${label}`, label]))
    return [...own, ...(list?.items ?? []).filter(({ label }) => !known.has(label))]
  },
}

const imported: vscode.CompletionItemProvider = {
  provideCompletionItems: async (document, position) => {
    if (document.uri.scheme === scheme) return []
    const before = document.lineAt(position).text.slice(0, position.character)
    if (!/[.#-][\w-]*$|var\([^)]*$/.test(before)) return []
    const buildings = await findBuildingsOf(document.uri)
    if (buildings.length === 0) return []
    const texts = await Promise.all(
      buildings.map(async ({ uri, text }) => {
        const floors = listFilesOf(uri, text).filter(({ path }) => path.endsWith('.layia'))
        return [text, ...(await Promise.all(floors.map((floor) => readText(floor.uri))))]
      }),
    )
    const known = texts.flat().filter((text) => text !== undefined)
    return toItems(completeSelectors(known, document.getText(), before), position)
  },
}

const hover: vscode.HoverProvider = {
  provideHover: async (document, position) => {
    if (!isPositionInCss(document, position)) return undefined
    const hovers = await vscode.commands.executeCommand<vscode.Hover[]>(
      'vscode.executeHoverProvider',
      await openCss(document),
      position,
    )
    return hovers?.[0]
  },
}

const colors: vscode.DocumentColorProvider = {
  provideDocumentColors: async (document) => {
    if (scan(document.getText()).styles.length === 0) return []
    return vscode.commands.executeCommand<vscode.ColorInformation[]>(
      'vscode.executeDocumentColorProvider',
      await openCss(document),
    )
  },
  provideColorPresentations: async (color, { document, range }) =>
    vscode.commands.executeCommand<vscode.ColorPresentation[]>(
      'vscode.executeColorPresentationProvider',
      color,
      { uri: await openCss(document), range },
    ),
}

const contents: vscode.TextDocumentContentProvider = {
  provideTextDocumentContent: ({ path }) => {
    const original = decodeURIComponent(path.slice(1, -'.css'.length))
    const document = vscode.workspace.textDocuments.find(({ uri }) => uri.toString() === original)
    return document && isLayia(document) ? readCss(document.getText()) : undefined
  },
}

export const registerCss = (): vscode.Disposable =>
  vscode.Disposable.from(
    vscode.workspace.registerTextDocumentContentProvider(scheme, contents),
    vscode.languages.registerCompletionItemProvider(
      'layia',
      embedded,
      '.',
      '#',
      '-',
      ':',
      '(',
      ' ',
    ),
    vscode.languages.registerCompletionItemProvider('css', imported, '.', '#', '-', '('),
    vscode.languages.registerHoverProvider('layia', hover),
    vscode.languages.registerColorProvider('layia', colors),
  )
