import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { check } from './check'
import { LayiaError } from './error'
import { parse } from './parse'

type Exports = {
  memory: { buffer: ArrayBuffer }
  source: (length: number) => number
  parse: () => number
  check: () => number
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

const runWithWasm = (name: 'parse' | 'check', text: Uint8Array): unknown => {
  const address = wasm.source(text.length)
  new Uint8Array(wasm.memory.buffer, address, text.length).set(text)
  const length = wasm[name]()
  // The call can grow the memory, which replaces its buffer.
  const outcome = new Uint8Array(wasm.memory.buffer, wasm.outcome(), length)
  return JSON.parse(new TextDecoder().decode(outcome))
}

const runWithJavaScript = (name: 'parse' | 'check', source: string) => {
  try {
    return name === 'parse' ? { building: parse(source) } : { warnings: check(source) }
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
    for (const name of ['parse', 'check'] as const) {
      expect(runWithWasm(name, text)).toEqual(
        toJson(runWithJavaScript(name, text.toString('utf8'))),
      )
    }
  })

  it('reports the line that is not valid UTF-8', () => {
    const text = Buffer.concat([
      Buffer.from('format: 0\nbuilding: "図書館"\n// '),
      Buffer.of(0x90, 0x7d),
      Buffer.from('\nfloor 1'),
    ])
    expect(runWithWasm('parse', text)).toMatchObject({ error: { line: 3 } })
  })

  it('can be called again after a long file', () => {
    const long = Buffer.from(`format: 0\n${'// 図書館\n'.repeat(100_000)}floor`)
    expect(runWithWasm('parse', long)).toMatchObject({ error: { line: 100_002 } })
    expect(runWithWasm('parse', Buffer.from('format: 0'))).toEqual({
      building: { names: {}, floors: [], routes: [], custom: {} },
    })
  })
})
