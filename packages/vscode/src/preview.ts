import * as vscode from 'vscode'
import { readSources, toProblem } from '../../language-server/src/problems'
import { draw, parse } from '../../layia/src'
import { wrappedFloor } from '../../layia/src/floor-file'
import { findBuildingsOf, isLayia, readerFor, readText, resolvePath, watchFiles } from './documents'
import type { FromPreview, Selection, ToPreview } from './preview-messages'

const delay = 150

const createNonce = () =>
  [...crypto.getRandomValues(new Uint8Array(16))]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')

const htmlFor = (webview: vscode.Webview, extension: vscode.Uri) => {
  const nonce = createNonce()
  const uriOf = (name: string) =>
    webview.asWebviewUri(vscode.Uri.joinPath(extension, 'dist', name)).toString()
  // The CSS of a map cannot load anything, because only data URLs are allowed.
  const policy = `default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline' ${webview.cspSource}; script-src 'nonce-${nonce}'`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="${uriOf('preview.css')}">
<title>Layia preview</title>
</head>
<body>
<header>
<label>Floor <select id="floor"></select></label>
<div role="group" aria-label="Zoom">
<button type="button" id="out" aria-label="Zoom out">−</button>
<button type="button" id="fit">Fit</button>
<button type="button" id="in" aria-label="Zoom in">+</button>
</div>
</header>
<p id="problem" role="status" hidden></p>
<main id="map" tabindex="0" aria-label="Map"></main>
<script nonce="${nonce}" src="${uriOf('preview.iife.js')}"></script>
</body>
</html>`
}

/** Shows the map of the active file beside the editor, and follows the editor to other files. */
class Preview implements vscode.Disposable {
  private readonly subscriptions: vscode.Disposable[]
  private timer: ReturnType<typeof setTimeout> | undefined
  /** The files that the shown map consists of, by their paths. */
  private files = new Map<string, string>()
  private updates = 0

  constructor(
    private readonly panel: vscode.WebviewPanel,
    private building: vscode.Uri,
    extension: vscode.Uri,
  ) {
    panel.webview.html = htmlFor(panel.webview, extension)
    this.subscriptions = [
      panel.webview.onDidReceiveMessage((message: FromPreview) => {
        if (message.type === 'ready') this.schedule()
        else void this.reveal(message)
      }),
      vscode.workspace.onDidChangeTextDocument(({ document }) => {
        if (this.belongs(document.uri)) this.schedule()
      }),
      vscode.workspace.onDidSaveTextDocument(({ uri }) => {
        if (this.belongs(uri)) this.schedule()
      }),
      watchFiles((uri) => {
        if (this.belongs(uri)) this.schedule()
      }),
      vscode.window.onDidChangeActiveTextEditor((editor) => {
        if (editor && isLayia(editor.document)) void this.show(editor.document.uri)
      }),
      vscode.window.onDidChangeTextEditorSelection(({ textEditor }) => {
        const selection = this.selectionIn(textEditor)
        if (selection) this.post({ type: 'select', selection })
      }),
    ]
  }

  dispose() {
    clearTimeout(this.timer)
    // An update that is still reading files must not change the closed panel.
    this.updates += 1
    for (const subscription of this.subscriptions) subscription.dispose()
  }

  async show(uri: vscode.Uri) {
    if (!this.belongs(uri)) {
      // The file of a floor is shown in its building, which has the style.
      const [building] = await findBuildingsOf(uri)
      this.building = building?.uri ?? uri
      this.files.clear()
    }
    this.schedule()
  }

  private belongs(uri: vscode.Uri) {
    const key = uri.toString()
    return key === this.building.toString() || this.files.has(key)
  }

  private post(message: ToPreview) {
    void this.panel.webview.postMessage(message)
  }

  private schedule() {
    clearTimeout(this.timer)
    this.timer = setTimeout(() => void this.update(), delay)
  }

  private async update() {
    const { building } = this
    this.updates += 1
    const update = this.updates
    const text = await readText(building)
    if (text === undefined || update !== this.updates) return
    const title = building.path.split('/').at(-1) ?? ''
    this.panel.title = `Preview ${title}`
    const files = new Map<string, string>()
    this.files = files
    try {
      const read = readerFor(building)
      const { source, files: texts } = await readSources(text, (path) => {
        files.set(resolvePath(building, path).toString(), path)
        return read(path)
      })
      if (update !== this.updates) return
      const { floors } = parse(source, texts)
      const drawings = draw(source, texts).map(({ svg, label, name }, index) => {
        const file = floors[index]?.file
        if (file === wrappedFloor) return { svg, label: title }
        return { svg, label, ...(name && { name }), ...(file && { file }) }
      })
      const editor = vscode.window.activeTextEditor
      const selection = editor && this.selectionIn(editor)
      this.post({
        type: 'map',
        building: building.toString(),
        floors: drawings,
        ...(selection && { selection }),
      })
    } catch (error) {
      const { file, line, message } = toProblem(error)
      const place = file === undefined || file === wrappedFloor ? title : file
      this.post({ type: 'problem', message: `${place}:${line}: ${message}` })
    }
  }

  private selectionIn({ document, selection }: vscode.TextEditor): Selection | undefined {
    if (!this.belongs(document.uri)) return undefined
    const file = this.files.get(document.uri.toString())
    return { ...(file && { file }), line: selection.active.line + 1 }
  }

  private async reveal({ file, line }: Selection) {
    const uri = file === undefined ? this.building : resolvePath(this.building, file)
    const shown = vscode.window.visibleTextEditors.find(
      ({ document }) => document.uri.toString() === uri.toString(),
    )
    const column = shown?.viewColumn ?? vscode.ViewColumn.One
    const place = new vscode.Range(line - 1, 0, line - 1, 0)
    await vscode.window.showTextDocument(uri, { viewColumn: column, selection: place })
  }
}

export const registerPreview = (extension: vscode.Uri): vscode.Disposable => {
  let preview: Preview | undefined
  const command = vscode.commands.registerCommand('layia.showPreview', async (uri?: vscode.Uri) => {
    const target = uri ?? vscode.window.activeTextEditor?.document.uri
    if (!target) return
    if (preview) {
      await preview.show(target)
      return
    }
    const [building] = await findBuildingsOf(target)
    const panel = vscode.window.createWebviewPanel(
      'layia.preview',
      'Preview',
      { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [vscode.Uri.joinPath(extension, 'dist')],
      },
    )
    preview = new Preview(panel, building?.uri ?? target, extension)
    panel.onDidDispose(() => {
      preview?.dispose()
      preview = undefined
    })
  })
  return vscode.Disposable.from(command, { dispose: () => preview?.dispose() })
}
