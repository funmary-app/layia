import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PassThrough } from 'node:stream'
import { pathToFileURL } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  type CompletionItem,
  createConnection,
  createProtocolConnection,
  type Diagnostic,
  type DocumentSymbol,
  type ProtocolConnection,
  type PublishDiagnosticsParams,
} from 'vscode-languageserver/node'
import { serve } from './server'

let folder: string
let editor: ProtocolConnection
let reports: PublishDiagnosticsParams[]

const uriOf = (file: string) => pathToFileURL(join(folder, file)).href

beforeEach(async () => {
  folder = mkdtempSync(join(tmpdir(), 'layia-server-'))
  const toServer = new PassThrough()
  const toEditor = new PassThrough()
  serve(createConnection(toServer, toEditor))
  editor = createProtocolConnection(toEditor, toServer)
  reports = []
  editor.onNotification('textDocument/publishDiagnostics', (report: PublishDiagnosticsParams) => {
    reports.push(report)
  })
  editor.listen()
  await editor.sendRequest('initialize', { processId: null, rootUri: null, capabilities: {} })
  await editor.sendNotification('initialized', {})
})

afterEach(() => {
  editor.dispose()
  rmSync(folder, { recursive: true })
})

const open = (file: string, text: string) =>
  editor.sendNotification('textDocument/didOpen', {
    textDocument: { uri: uriOf(file), languageId: 'layia', version: 1, text },
  })

const change = (file: string, version: number, text: string) =>
  editor.sendNotification('textDocument/didChange', {
    textDocument: { uri: uriOf(file), version },
    contentChanges: [{ text }],
  })

/** Waits for the next report about a file. */
const nextReport = async (file: string) =>
  expect
    .poll(() => reports.find(({ uri }) => uri === uriOf(file)), { timeout: 5000 })
    .toBeDefined()
    .then((): Diagnostic[] => {
      const report = reports.find(({ uri }) => uri === uriOf(file))
      reports = []
      return report?.diagnostics ?? []
    })

const ask = <Result>(method: string, file: string, parameters = {}) =>
  editor.sendRequest<Result>(`textDocument/${method}`, {
    textDocument: { uri: uriOf(file) },
    ...parameters,
  })

const range = (line: number, start: number, end: number) => ({
  start: { line, character: start },
  end: { line, character: end },
})

describe('diagnostics', () => {
  it('reports warnings with a code, and errors, as the text changes', async () => {
    await open('a.layia', 'floor 1 {\n  [A] at 0,0 4x4\n  [B] at 3,0 4x4\n}')
    expect(await nextReport('a.layia')).toMatchObject([
      { severity: 2, code: 'rooms-overlap', source: 'layia', range: range(2, 2, 16) },
    ])
    await change('a.layia', 2, 'floor 1 {\n  [A] at 0\n}')
    expect(await nextReport('a.layia')).toMatchObject([{ severity: 1, range: range(1, 2, 10) }])
    await change('a.layia', 3, 'floor 1')
    expect(await nextReport('a.layia')).toEqual([])
  })

  it('checks a building again after one of its files changes', async () => {
    writeFileSync(join(folder, '1.layia'), '[A] at 0')
    await open('a.layia', 'building: "A"\nfloor 1 from "1.layia"')
    expect(await nextReport('a.layia')).toMatchObject([
      {
        message: expect.stringMatching(/^1\.layia:1: /),
        range: range(1, 0, 22),
        relatedInformation: [{ location: { uri: uriOf('1.layia') } }],
      },
    ])
    await open('1.layia', '[A] at 0,0 4x4')
    expect(await nextReport('a.layia')).toEqual([])
  })

  it('checks a building again after a file on the disk changes', async () => {
    await open('a.layia', 'style from "a.css"')
    expect(await nextReport('a.layia')).toHaveLength(1)
    writeFileSync(join(folder, 'a.css'), '')
    await editor.sendNotification('workspace/didChangeWatchedFiles', {
      changes: [{ uri: uriOf('a.css'), type: 1 }],
    })
    expect(await nextReport('a.layia')).toEqual([])
  })
})

it('formats a file, and leaves one with a mistake alone', async () => {
  const options = { options: { tabSize: 2, insertSpaces: true } }
  await open('a.layia', 'floor 1 {\n[A] at 0,0 4x4\n}\n')
  expect(await ask('formatting', 'a.layia', options)).toEqual([
    {
      range: { start: { line: 0, character: 0 }, end: { line: 3, character: 0 } },
      newText: 'floor 1 { [A] at 0,0 4x4 }\n',
    },
  ])
  await open('b.layia', 'floor {')
  expect(await ask('formatting', 'b.layia', options)).toEqual([])
})

it('completes kinds, IDs, and codes in a map, and the classes of a drawing in CSS', async () => {
  const lines = [
    'floor 1 {',
    '  [A] #hall at 0,0 4x4 .quiet',
    '  [B] at 4,0 4x4 .q',
    '  [C] at 8,0 4x4 { allow: "rooms',
    '}',
    'route #',
    'style { .layia-r',
  ]
  await open('a.layia', lines.join('\n'))
  const complete = async (line: number) => {
    const position = { line, character: lines[line]?.length ?? 0 }
    const items = await ask<CompletionItem[]>('completion', 'a.layia', { position })
    return new Map(items.map(({ label, textEdit }) => [label, textEdit]))
  }
  expect((await complete(2)).get('quiet')).toEqual({ range: range(2, 18, 19), newText: 'quiet' })
  expect((await complete(3)).get('rooms-overlap')).toMatchObject({ range: range(3, 27, 32) })
  expect([...(await complete(5)).keys()]).toEqual(['hall'])
  expect([...(await complete(6)).keys()]).toEqual(expect.arrayContaining(['quiet', 'layia-room']))
})

it('links to other files', async () => {
  await open('a.layia', 'floor 1 from "floors/first floor.layia"')
  expect(await ask('documentLink', 'a.layia')).toEqual([
    { range: range(0, 14, 38), target: uriOf('floors/first floor.layia') },
  ])
})

it('lists the floors and rooms', async () => {
  await open(
    'a.layia',
    'floor 1 [Entrance] {\n  [Hall] #hall at 0,0 8x8 {\n    [] at 0,0 2x2 .desk\n  }\n}',
  )
  const [floor] = await ask<DocumentSymbol[]>('documentSymbol', 'a.layia')
  expect(floor).toMatchObject({
    name: '1',
    detail: 'Entrance',
    range: { start: { line: 0, character: 0 }, end: { line: 4, character: 1 } },
    children: [
      {
        name: 'Hall',
        detail: '#hall',
        range: { start: { line: 1, character: 2 }, end: { line: 3, character: 3 } },
        selectionRange: range(1, 2, 27),
        children: [{ name: '.desk', range: range(2, 4, 23) }],
      },
    ],
  })
})

describe('definition', () => {
  const map = [
    'floor 1 {',
    '  [A] #a at 0,0 4x4 { door at 4,2 }',
    '  [Lift] #lift at 4,0 4x4',
    '}',
    'floor 2 from "2.layia"',
    'route [R] 1#a #lift 2#lift',
  ].join('\n')

  it('finds the rooms that a route names', async () => {
    writeFileSync(join(folder, '2.layia'), '\n[Lift] #lift at 4,0 4x4')
    await open('a.layia', map)
    const define = (character: number) =>
      ask('definition', 'a.layia', { position: { line: 5, character } })
    expect(await define(11)).toEqual([{ uri: uriOf('a.layia'), range: range(1, 2, 35) }])
    expect(await define(16)).toEqual([{ uri: uriOf('a.layia'), range: range(2, 2, 25) }])
    expect(await define(25)).toEqual([{ uri: uriOf('2.layia'), range: range(1, 0, 0) }])
    expect(await define(3)).toEqual([])
  })
})
