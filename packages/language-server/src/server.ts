import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { format, LayiaError, listFiles, parse } from 'layia'
import {
  type CompletionItem,
  CompletionItemKind,
  type Connection,
  type Diagnostic,
  DiagnosticSeverity,
  DidChangeWatchedFilesNotification,
  type DocumentSymbol,
  SymbolKind,
  TextDocumentSyncKind,
  TextDocuments,
} from 'vscode-languageserver'
import { TextDocument } from 'vscode-languageserver-textdocument'
import { version } from '../package.json'
import { completeMap, completeSelectors, isInCss, readCss, type Suggestion } from './completion'
import { findDefinition } from './definition'
import { findLinks, lineOfFiles } from './links'
import { type Entry, findOutline } from './outline'
import { findProblems, type Problem, readSources } from './problems'
import { scan } from './scan'

/** How long the server waits after a change, so that it does not check a file for every letter. */
const delay = 200

const ignoreMistake = (error: unknown) => {
  if (!(error instanceof LayiaError)) throw error
  return undefined
}

const resolvePath = (uri: string, path: string) => {
  const relative = path.split('/').map(encodeURIComponent).join('/')
  // A document that was never saved has no folder.
  return URL.canParse(relative, uri) ? new URL(relative, uri).href : relative
}

// Editors write drive letters in different ways, such as d%3A and D:.
const normalize = (uri: string) =>
  decodeURIComponent(uri).replace(/^file:\/\/\/[A-Z]:/, (start) => start.toLowerCase())
const isSameFile = (one: string, other: string) => normalize(one) === normalize(other)

const itemKinds: Record<Suggestion['type'], CompletionItemKind> = {
  kind: CompletionItemKind.Class,
  id: CompletionItemKind.Constant,
  variable: CompletionItemKind.Variable,
  warning: CompletionItemKind.EnumMember,
}

// The specification makes other encodings an error.
const decoder = new TextDecoder('utf-8', { fatal: true })

/** Answers the requests of an editor, until it closes the connection. */
export const serve = (connection: Connection) => {
  const documents = new TextDocuments(TextDocument)
  let watchesFiles = false

  /** Reads a file with the changes that are not saved yet. */
  const readText = async (uri: string) => {
    const open = documents.all().find((other) => isSameFile(other.uri, uri))
    if (open) return open.getText()
    try {
      return decoder.decode(await readFile(fileURLToPath(uri)))
    } catch {
      return undefined
    }
  }

  const readerFor =
    ({ uri }: TextDocument) =>
    (path: string) =>
      readText(resolvePath(uri, path))

  const readBuilding = async (document: TextDocument) => {
    const { source, files, isFloorFile } = await readSources(
      document.getText(),
      readerFor(document),
    )
    return { building: parse(source, files), isFloorFile }
  }

  const rangeOf = (document: TextDocument, { start, end }: { start: number; end: number }) => ({
    start: document.positionAt(start),
    end: document.positionAt(end),
  })

  const lineRange = (document: TextDocument, line: number) => {
    const start = { line: line - 1, character: 0 }
    const text = document.getText({ start, end: { line, character: 0 } }).trimEnd()
    return {
      start: { line: line - 1, character: text.search(/\S|$/) },
      end: { line: line - 1, character: text.length },
    }
  }

  const toDiagnostic = (document: TextDocument, problem: Problem): Diagnostic => {
    const { file, line, code, message } = problem
    const shared = {
      severity: code ? DiagnosticSeverity.Warning : DiagnosticSeverity.Error,
      source: 'layia',
      ...(code && { code }),
    }
    if (file === undefined) return { ...shared, range: lineRange(document, line), message }
    const place = { line: line - 1, character: 0 }
    const location = {
      uri: resolvePath(document.uri, file),
      range: { start: place, end: place },
    }
    return {
      ...shared,
      range: lineRange(document, lineOfFiles(document.getText())),
      message: `${file}:${line}: ${message}`,
      relatedInformation: [{ location, message }],
    }
  }

  const report = async (document: TextDocument) => {
    const { uri, version } = document
    const problems = await findProblems(document.getText(), readerFor(document))
    // A newer version gets a report of its own.
    if (documents.get(uri)?.version !== version) return
    const diagnostics = problems.map((problem) => toDiagnostic(document, problem))
    await connection.sendDiagnostics({ uri, version, diagnostics })
  }

  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  const schedule = ({ uri }: TextDocument) => {
    clearTimeout(timers.get(uri))
    const check = () => {
      timers.delete(uri)
      const document = documents.get(uri)
      if (!document) return
      report(document).catch((error) => connection.console.error(String(error)))
    }
    timers.set(uri, setTimeout(check, delay))
  }

  /** Checks the open buildings that a changed file belongs to. */
  const updateBuildingsOf = (changed: string) => {
    for (const document of documents.all()) {
      const paths = tryToListFiles(document.getText())
      if (paths.some((path) => isSameFile(resolvePath(document.uri, path), changed))) {
        schedule(document)
      }
    }
  }

  connection.onInitialize(({ capabilities }) => {
    watchesFiles = capabilities.workspace?.didChangeWatchedFiles?.dynamicRegistration ?? false
    return {
      capabilities: {
        textDocumentSync: TextDocumentSyncKind.Incremental,
        documentFormattingProvider: true,
        completionProvider: { triggerCharacters: ['.', '#', '"', '-', '('] },
        documentLinkProvider: {},
        documentSymbolProvider: true,
        definitionProvider: true,
      },
      serverInfo: { name: 'layia-language-server', version },
    }
  })

  connection.onInitialized(async () => {
    if (!watchesFiles) return
    const watchers = [{ globPattern: '**/*.{layia,css}' }]
    await connection.client.register(DidChangeWatchedFilesNotification.type, { watchers })
  })

  documents.onDidChangeContent(({ document }) => {
    schedule(document)
    updateBuildingsOf(document.uri)
  })
  documents.onDidClose(({ document: { uri } }) => {
    clearTimeout(timers.get(uri))
    timers.delete(uri)
    connection.sendDiagnostics({ uri, diagnostics: [] })
    // Changes that were not saved are gone.
    updateBuildingsOf(uri)
  })
  connection.onDidChangeWatchedFiles(({ changes }) => {
    for (const { uri } of changes) updateBuildingsOf(uri)
  })

  connection.onDocumentFormatting(({ textDocument }) => {
    const document = documents.get(textDocument.uri)
    if (!document) return null
    const text = document.getText()
    const formatted = tryToFormat(text)
    if (formatted === undefined || formatted === text) return []
    return [{ range: rangeOf(document, { start: 0, end: text.length }), newText: formatted }]
  })

  connection.onCompletion(({ textDocument, position }) => {
    const document = documents.get(textDocument.uri)
    if (!document) return null
    const text = document.getText()
    const found = scan(text)
    const before = document.getText({ start: { ...position, character: 0 }, end: position })
    const { length, items } = isInCss(found, document.offsetAt(position))
      ? completeSelectors([text], readCss(text), before)
      : completeMap(found, before)
    const start = { ...position, character: position.character - length }
    return items.map(
      ({ name, type, detail }): CompletionItem => ({
        label: name,
        kind: itemKinds[type],
        textEdit: { range: { start, end: position }, newText: name },
        ...(detail && { detail }),
      }),
    )
  })

  connection.onDocumentLinks(({ textDocument }) => {
    const document = documents.get(textDocument.uri)
    if (!document) return null
    return findLinks(document.getText()).map(({ path, ...range }) => ({
      range: rangeOf(document, range),
      target: resolvePath(document.uri, path),
    }))
  })

  connection.onDocumentSymbol(async ({ textDocument }) => {
    const document = documents.get(textDocument.uri)
    const read = document && (await readBuilding(document).catch(ignoreMistake))
    if (!read) return null
    const toSymbol = ({
      type,
      name,
      detail,
      selection,
      children,
      ...range
    }: Entry): DocumentSymbol => ({
      name,
      detail,
      kind: type === 'floor' ? SymbolKind.Namespace : SymbolKind.Field,
      range: rangeOf(document, range),
      selectionRange: rangeOf(document, selection),
      children: children.map(toSymbol),
    })
    return findOutline(document.getText(), read.building, read.isFloorFile).map(toSymbol)
  })

  connection.onDefinition(async ({ textDocument, position }) => {
    const document = documents.get(textDocument.uri)
    const read = document && (await readBuilding(document).catch(ignoreMistake))
    if (!read) return null
    const offset = document.offsetAt(position)
    return findDefinition(document.getText(), offset, read.building).map(({ file, line }) => {
      const start = { line: line - 1, character: 0 }
      const isHere = file === undefined || read.isFloorFile
      return {
        uri: isHere ? document.uri : resolvePath(document.uri, file),
        range: isHere ? lineRange(document, line) : { start, end: start },
      }
    })
  })

  documents.listen(connection)
  connection.listen()
}

const tryToFormat = (text: string) => {
  try {
    return format(text)
  } catch (error) {
    return ignoreMistake(error)
  }
}

const tryToListFiles = (text: string) => {
  try {
    return listFiles(text)
  } catch (error) {
    return ignoreMistake(error) ?? []
  }
}
