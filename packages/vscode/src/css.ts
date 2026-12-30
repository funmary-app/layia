import * as vscode from 'vscode'
import { findBuildingsOf, isLayia, listFilesOf, readText } from './documents'
import { scan } from './scan'
import { drawingClasses, drawingVariables, findKindsAndIds, findVariables } from './words'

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

const readCss = (text: string) => {
  let css = ''
  for (const { start, end } of scan(text).styles) {
    css += text.slice(css.length, start).replace(/[^\n]/g, ' ') + text.slice(start, end)
  }
  return css
}

const isInCss = (document: vscode.TextDocument, position: vscode.Position) => {
  const offset = document.offsetAt(position)
  return scan(document.getText()).styles.some(({ start, end }) => start <= offset && offset <= end)
}

const toItems = (
  names: Iterable<string>,
  kind: vscode.CompletionItemKind,
  range: vscode.Range,
  details: Record<string, string> = {},
) =>
  [...new Set(names)].map((name) => {
    const item = new vscode.CompletionItem(name, kind)
    item.range = range
    item.sortText = `0${name}`
    if (details[name]) item.detail = details[name]
    return item
  })

/** Suggests the kinds, IDs, and variables of buildings in a style sheet for them. */
const completeSelectors = (
  document: vscode.TextDocument,
  position: vscode.Position,
  buildings: string[],
  css: string,
) => {
  const { Class, Constant, Variable } = vscode.CompletionItemKind
  const before = document.lineAt(position).text.slice(0, position.character)
  const [, mark = '', word = ''] = before.match(/([.#]|(?<![\w-])(?=--))([\w-]*)$/) ?? []
  const range = new vscode.Range(position.translate(0, -word.length), position)
  const words = buildings.map((text) => findKindsAndIds(scan(text)))
  if (word.startsWith('--') || /var\(\s*[\w-]*$/.test(before)) {
    const start = before.match(/[\w-]*$/)?.[0].length ?? 0
    const names = [...Object.keys(drawingVariables), ...findVariables(css)]
    const place = new vscode.Range(position.translate(0, -start), position)
    return toItems(names, Variable, place, drawingVariables)
  }
  // A value can contain a color or a decimal number, which start with # and . too.
  const isValue = /^\s*[\w-]+\s*:/.test(before.split(/[{};]/).at(-1) ?? '')
  if (isValue) return []
  if (mark === '.') {
    const names = [...words.flatMap(({ kinds }) => kinds), ...Object.keys(drawingClasses)]
    return toItems(names, Class, range, drawingClasses)
  }
  if (mark === '#')
    return toItems(
      words.flatMap(({ ids }) => ids),
      Constant,
      range,
    )
  return []
}

const embedded: vscode.CompletionItemProvider = {
  provideCompletionItems: async (document, position, _, { triggerCharacter }) => {
    if (!isInCss(document, position)) return []
    const text = document.getText()
    const own = completeSelectors(document, position, [text], readCss(text))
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
    return completeSelectors(document, position, known, document.getText())
  },
}

const hover: vscode.HoverProvider = {
  provideHover: async (document, position) => {
    if (!isInCss(document, position)) return undefined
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
