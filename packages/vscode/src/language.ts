import * as vscode from 'vscode'
import { completeMap, isInCss } from '../../language-server/src/completion'
import { findDefinition } from '../../language-server/src/definition'
import { findLinks } from '../../language-server/src/links'
import { type Entry, findOutline } from '../../language-server/src/outline'
import { readSources } from '../../language-server/src/problems'
import { scan } from '../../language-server/src/scan'
import { format, LayiaError, parse } from '../../layia/src'
import { lineRange, readerFor, resolvePath, toItems } from './documents'

/** The file has a mistake while someone is typing, which the diagnostics already show. */
const ignoreMistake = (error: unknown) => {
  if (!(error instanceof LayiaError)) throw error
  return undefined
}

const tryToFormat = (text: string) => {
  try {
    return format(text)
  } catch (error) {
    return ignoreMistake(error)
  }
}

const readBuilding = async (document: vscode.TextDocument) => {
  const { source, files, isFloorFile } = await readSources(
    document.getText(),
    readerFor(document.uri),
  )
  return { building: parse(source, files), isFloorFile }
}

const formatter: vscode.DocumentFormattingEditProvider = {
  provideDocumentFormattingEdits: (document) => {
    const text = document.getText()
    const formatted = tryToFormat(text)
    if (formatted === undefined || formatted === text) return []
    const end = document.lineAt(document.lineCount - 1).range.end
    return [vscode.TextEdit.replace(new vscode.Range(0, 0, end.line, end.character), formatted)]
  },
}

const completion: vscode.CompletionItemProvider = {
  provideCompletionItems: (document, position) => {
    const found = scan(document.getText())
    if (isInCss(found, document.offsetAt(position))) return []
    const before = document.lineAt(position).text.slice(0, position.character)
    return toItems(completeMap(found, before), position)
  },
}

const links: vscode.DocumentLinkProvider = {
  provideDocumentLinks: (document) =>
    findLinks(document.getText()).map(
      ({ path, ...range }) =>
        new vscode.DocumentLink(rangeOf(document, range), resolvePath(document.uri, path)),
    ),
}

const rangeOf = (document: vscode.TextDocument, { start, end }: { start: number; end: number }) =>
  new vscode.Range(document.positionAt(start), document.positionAt(end))

const symbols: vscode.DocumentSymbolProvider = {
  provideDocumentSymbols: async (document) => {
    const read = await readBuilding(document).catch(ignoreMistake)
    if (!read) return []
    const toSymbol = ({ type, name, detail, selection, children, ...range }: Entry) => {
      const symbol = new vscode.DocumentSymbol(
        name,
        detail,
        vscode.SymbolKind[type === 'floor' ? 'Namespace' : 'Field'],
        rangeOf(document, range),
        rangeOf(document, selection),
      )
      symbol.children = children.map(toSymbol)
      return symbol
    }
    return findOutline(document.getText(), read.building, read.isFloorFile).map(toSymbol)
  },
}

const definition: vscode.DefinitionProvider = {
  provideDefinition: async (document, position) => {
    const read = await readBuilding(document).catch(ignoreMistake)
    if (!read) return []
    const offset = document.offsetAt(position)
    return findDefinition(document.getText(), offset, read.building).map(({ file, line }) =>
      file === undefined || read.isFloorFile
        ? new vscode.Location(document.uri, lineRange(document, line))
        : new vscode.Location(resolvePath(document.uri, file), new vscode.Position(line - 1, 0)),
    )
  },
}

export const registerLanguage = (): vscode.Disposable =>
  vscode.Disposable.from(
    vscode.languages.registerDocumentFormattingEditProvider('layia', formatter),
    vscode.languages.registerCompletionItemProvider('layia', completion, '.', '#', '"'),
    vscode.languages.registerDocumentLinkProvider('layia', links),
    vscode.languages.registerDefinitionProvider('layia', definition),
    vscode.languages.registerDocumentSymbolProvider('layia', symbols),
  )
