import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { check } from './check'
import { readFilesOf, readTest, tests } from './conformance-tests'
import { draw } from './draw'
import { LayiaError } from './error'
import { format } from './format'
import { listFiles } from './list-files'
import { parse } from './parse'

type Exports = {
  memory: { buffer: ArrayBuffer }
  source: (length: number) => number
  add_file: (pathLength: number, textLength: number) => number
  parse: () => number
  check: () => number
  draw: () => number
  list_files: () => number
  format: () => number
  outcome: () => number
}

// These types are part of the DOM library, which the rest of the package must not use.
declare const WebAssembly: {
  instantiate: (file: Uint8Array) => Promise<{ instance: { exports: unknown } }>
}

const file = new URL('../_build/wasm/release/build/wasm/wasm.wasm', import.meta.url)
const { instance } = await WebAssembly.instantiate(readFileSync(file))
const wasm = instance.exports as Exports

type Name = 'parse' | 'check' | 'draw' | 'list_files' | 'format'

/** The path and the text of the file of a floor. */
type FloorFile = [path: string, text: Uint8Array]

const write = (address: number, bytes: Uint8Array) =>
  new Uint8Array(wasm.memory.buffer, address, bytes.length).set(bytes)

const runWithWasm = (name: Name, text: Uint8Array, files: FloorFile[] = []): unknown => {
  write(wasm.source(text.length), text)
  for (const [file, content] of files) {
    const path = Buffer.from(file)
    write(wasm.add_file(path.length, content.length), Buffer.concat([path, content]))
  }
  const length = wasm[name]()
  // The call can grow the memory, which replaces its buffer.
  const outcome = new Uint8Array(wasm.memory.buffer, wasm.outcome(), length)
  return JSON.parse(new TextDecoder().decode(outcome))
}

const runWithJavaScript = (name: Name, source: string, files: Map<string, string>) => {
  try {
    if (name === 'list_files') return { files: listFiles(source) }
    if (name === 'format') return { formatted: format(source) }
    if (name === 'draw') return { drawings: draw(source, files) }
    return name === 'parse'
      ? { building: parse(source, files) }
      : { warnings: check(source, files) }
  } catch (error) {
    if (!(error instanceof LayiaError)) throw error
    const { file, line, message } = error
    return { error: { file, line, message: message.replace(/^line .*?: /, '') } }
  }
}

const toJson = (value: unknown): unknown =>
  JSON.parse(
    JSON.stringify(value, (_, member) =>
      member instanceof Map ? Object.fromEntries(member) : member,
    ),
  )

// The test with the most statements gives 11 MB of JSON, which takes 3 to 5 seconds in CI.
const timeout = 30_000

describe('the WebAssembly build', () => {
  it.each(tests)(
    'gives the same outcome as the JavaScript build for %s',
    (path) => {
      const text = readTest(path)
      const files = readFilesOf(path)
      const decoded = new Map(files.map(({ file, text }) => [file, text.toString('utf8')]))
      for (const name of ['parse', 'check', 'draw', 'list_files', 'format'] as const) {
        expect(
          runWithWasm(
            name,
            text,
            files.map(({ file, text }) => [file, text]),
          ),
        ).toEqual(toJson(runWithJavaScript(name, text.toString('utf8'), decoded)))
      }
    },
    timeout,
  )

  it('reports the line that is not valid UTF-8', () => {
    const text = Buffer.concat([
      Buffer.from('format: 0\nbuilding: "図書館"\n// '),
      Buffer.of(0x90, 0x7d),
      Buffer.from('\nfloor 1'),
    ])
    expect(runWithWasm('parse', text)).toMatchObject({ error: { line: 3 } })
  })

  it('reports the line that is not valid UTF-8 in the file of a floor', () => {
    const text = Buffer.from('format: 0\nfloor 1 from "1.layia"')
    const broken = Buffer.concat([Buffer.from('format: 0\n// '), Buffer.of(0x90, 0x7d)])
    expect(runWithWasm('parse', text, [['1.layia', broken]])).toMatchObject({
      error: { file: '1.layia', line: 2 },
    })
  })

  it('forgets the files of floors when it gets another building', () => {
    const text = Buffer.from('format: 0\nfloor 1 from "1.layia"')
    const floor = Buffer.from('format: 0')
    expect(runWithWasm('parse', text, [['1.layia', floor]])).toHaveProperty('building')
    expect(runWithWasm('parse', text)).toMatchObject({ error: { line: 2 } })
  })

  it('can be called again after a long file', () => {
    const long = Buffer.from(`format: 0\n${'// 図書館\n'.repeat(100_000)}floor`)
    expect(runWithWasm('parse', long)).toMatchObject({ error: { line: 100_002 } })
    expect(runWithWasm('parse', Buffer.from('format: 0'))).toEqual({
      building: { names: {}, styles: [], floors: [], routes: [], custom: {} },
    })
  })
})
