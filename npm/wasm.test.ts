import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LayiaError } from './error'
import { parse } from './parse'

type Exports = {
  memory: { buffer: ArrayBuffer }
  source: (length: number) => number
  parse: () => number
  outcome: () => number
}

// These types are part of the DOM library, which the rest of the package must not use.
declare const WebAssembly: {
  instantiate: (file: Uint8Array) => Promise<{ instance: { exports: unknown } }>
}

const tests = new URL('../tests/', import.meta.url)
const file = new URL('../_build/wasm/release/build/wasm/wasm.wasm', import.meta.url)
const { instance } = await WebAssembly.instantiate(readFileSync(file))
const wasm = instance.exports as Exports

const parseWithWasm = (text: Uint8Array): unknown => {
  const address = wasm.source(text.length)
  new Uint8Array(wasm.memory.buffer, address, text.length).set(text)
  const length = wasm.parse()
  // Parsing can grow the memory, which replaces its buffer.
  const outcome = new Uint8Array(wasm.memory.buffer, wasm.outcome(), length)
  return JSON.parse(new TextDecoder().decode(outcome))
}

const parseWithJavaScript = (source: string) => {
  try {
    return { building: parse(source) }
  } catch (error) {
    if (!(error instanceof LayiaError)) throw error
    const { line, message } = error
    return { error: { line, message: message.replace(`line ${line}: `, '') } }
  }
}

const toJson = (value: unknown): unknown =>
  JSON.parse(
    JSON.stringify(value, (_, member) =>
      member instanceof Map ? Object.fromEntries(member) : member,
    ),
  )

describe('the WebAssembly build', () => {
  const inputs = readdirSync(tests, { recursive: true, encoding: 'utf8' }).filter((path) =>
    path.endsWith('.layia'),
  )

  it.each(inputs)('gives the same outcome as the JavaScript build for %s', (path) => {
    const text = readFileSync(new URL(path.replaceAll('\\', '/'), tests))
    expect(parseWithWasm(text)).toEqual(toJson(parseWithJavaScript(text.toString('utf8'))))
  })

  it('reports the line that is not valid UTF-8', () => {
    const text = Buffer.concat([
      Buffer.from('format: 0\nbuilding: "図書館"\n// '),
      Buffer.of(0x90, 0x7d),
      Buffer.from('\nfloor 1'),
    ])
    expect(parseWithWasm(text)).toMatchObject({ error: { line: 3 } })
  })

  it('can be called again after a long file', () => {
    const long = Buffer.from(`format: 0\n${'// 図書館\n'.repeat(100_000)}floor`)
    expect(parseWithWasm(long)).toMatchObject({ error: { line: 100_002 } })
    expect(parseWithWasm(Buffer.from('format: 0'))).toEqual({
      building: { floors: [], custom: {} },
    })
  })
})
