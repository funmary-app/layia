import * as vscode from 'vscode'
import { lineOfFiles } from '../../language-server/src/links'
import { findProblems, type Problem } from '../../language-server/src/problems'
import { isLayia, lineRange, listFilesOf, readerFor, resolvePath, watchFiles } from './documents'

const delay = 250

const toDiagnostic = (range: vscode.Range, { code, message }: Problem) => {
  const severity = vscode.DiagnosticSeverity[code ? 'Warning' : 'Error']
  const diagnostic = new vscode.Diagnostic(range, message, severity)
  diagnostic.source = 'layia'
  if (code) diagnostic.code = code
  return diagnostic
}

const report = async (document: vscode.TextDocument, collection: vscode.DiagnosticCollection) => {
  const { uri, version } = document
  const problems = await findProblems(document.getText(), readerFor(uri))
  if (document.isClosed || document.version !== version) return
  collection.set(
    uri,
    problems.map((problem) => {
      const { file, line } = problem
      if (file === undefined) return toDiagnostic(lineRange(document, line), problem)
      // The mistake is in another file, so it is shown at the first floor here, with a link.
      const range = lineRange(document, lineOfFiles(document.getText()))
      const diagnostic = toDiagnostic(range, {
        ...problem,
        message: `${file}:${line}: ${problem.message}`,
      })
      const place = new vscode.Location(resolvePath(uri, file), new vscode.Position(line - 1, 0))
      diagnostic.relatedInformation = [
        new vscode.DiagnosticRelatedInformation(place, problem.message),
      ]
      return diagnostic
    }),
  )
}

export const registerDiagnostics = (): vscode.Disposable => {
  const collection = vscode.languages.createDiagnosticCollection('layia')
  const timers = new Map<string, ReturnType<typeof setTimeout>>()

  const schedule = (document: vscode.TextDocument) => {
    const key = document.uri.toString()
    clearTimeout(timers.get(key))
    timers.set(
      key,
      setTimeout(() => {
        timers.delete(key)
        void report(document, collection)
      }, delay),
    )
  }

  const update = (changed: vscode.TextDocument) => {
    if (isLayia(changed)) schedule(changed)
    if (isLayia(changed) || changed.languageId === 'css') updateBuildingsOf(changed.uri)
  }

  /** Checks the open buildings that a changed file belongs to. */
  const updateBuildingsOf = (changed: vscode.Uri) => {
    for (const document of vscode.workspace.textDocuments) {
      if (!isLayia(document)) continue
      const files = listFilesOf(document.uri, document.getText())
      if (files.some(({ uri }) => uri.toString() === changed.toString())) schedule(document)
    }
  }

  vscode.workspace.textDocuments.forEach(update)
  return vscode.Disposable.from(
    collection,
    vscode.workspace.onDidOpenTextDocument(update),
    vscode.workspace.onDidSaveTextDocument(update),
    vscode.workspace.onDidChangeTextDocument(({ document }) => update(document)),
    watchFiles(updateBuildingsOf),
    vscode.workspace.onDidCloseTextDocument(({ uri }) => {
      clearTimeout(timers.get(uri.toString()))
      timers.delete(uri.toString())
      collection.delete(uri)
    }),
    { dispose: () => timers.forEach(clearTimeout) },
  )
}
