import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build, createServer, type Rollup } from 'vite'
import { afterEach, beforeEach, expect, it } from 'vitest'
import layia, { type Options } from './index'

let folder: string

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'layia-vite-'))
})

afterEach(() => {
  rmSync(folder, { recursive: true, maxRetries: 5 })
})

const write = (files: Record<string, string>) => {
  for (const [path, text] of Object.entries(files)) writeFileSync(join(folder, path), text)
}

/** Builds a module that exports the import, and runs the result. */
const importWith = async (specifier: string, options?: Options) => {
  write({ 'main.js': `export { default } from '${specifier}'` })
  const warnings: Rollup.RollupLog[] = []
  const output = (await build({
    root: folder,
    configFile: false,
    logLevel: 'silent',
    plugins: [layia(options)],
    build: {
      write: false,
      minify: false,
      lib: { entry: join(folder, 'main.js'), formats: ['es'] },
      rollupOptions: { onwarn: (warning) => warnings.push(warning) },
    },
  })) as Rollup.RollupOutput[]
  const [chunk] = output[0]?.output ?? []
  if (!chunk) throw new Error('there is no output')
  const { default: value } = await import(
    /* @vite-ignore */ `data:text/javascript,${encodeURIComponent(chunk.code)}`
  )
  return { value, code: chunk.code, warnings }
}

const overlap = 'floor 1 {\n  [A] at 0,0 4x4\n  [B] at 3,0 4x4\n}\n'

it('imports a building with the files of its floors, and without the parser', async () => {
  write({
    'museum.layia': 'building: "Museum"\nbuilding-ja: "博物館"\nfloor 1 from "1.layia"',
    '1.layia': '[Lobby] #lobby at 0,0 8x4',
  })
  const { value, code, warnings } = await importWith('./museum.layia')
  expect(value).toMatchObject({
    name: 'Museum',
    names: new Map([['ja', '博物館']]),
    floors: [{ label: '1', file: '1.layia', rooms: [{ name: 'Lobby', id: 'lobby' }] }],
  })
  expect(code.length).toBeLessThan(2000)
  expect(warnings).toEqual([])
})

it('imports drawings with ?svg, including a CSS file', async () => {
  write({
    'museum.layia': 'style from "map.css"\nfloor 1 {\n  [Lobby] at 0,0 8x4\n}',
    'map.css': '.lobby { fill: red }',
  })
  const { value } = await importWith('./museum.layia?svg')
  expect(value).toEqual([{ label: '1', svg: expect.stringContaining('.lobby { fill: red }') }])
})

it('leaves other queries to Vite', async () => {
  write({ 'museum.layia': 'floor 1' })
  expect((await importWith('./museum.layia?raw')).value).toBe('floor 1')
})

it('returns what the transform option returns', async () => {
  write({ 'museum.layia': 'floor 1 [Ground]' })
  const { value } = await importWith('./museum.layia', {
    transform: ({ floors }, { path }) => ({
      names: floors.map(({ name }) => name),
      isHere: path.endsWith('museum.layia'),
    }),
  })
  expect(value).toEqual({ names: ['Ground'], isHere: true })
})

it('stops at a mistake, with the file and the line of a floor', async () => {
  write({ 'museum.layia': 'floor 1 from "1.layia"', '1.layia': '\n[Lobby] at 0' })
  await expect(importWith('./museum.layia')).rejects.toMatchObject({
    message: expect.stringContaining('1.layia'),
    errors: [{ loc: { file: expect.stringMatching(/1\.layia$/), line: 2 } }],
  })
})

it('refuses a file that is not UTF-8, and names it', async () => {
  write({ 'museum.layia': 'floor 1 from "1.layia"' })
  writeFileSync(join(folder, '1.layia'), Buffer.from('[é] at 0,0 4x4', 'latin1'))
  await expect(importWith('./museum.layia')).rejects.toThrow(/1\.layia.*not valid UTF-8/)
  await expect(importWith('./1.layia')).rejects.toThrow(/1\.layia.*not valid UTF-8/)
})

it('shows warnings, and stops at them with denyWarnings', async () => {
  write({ 'museum.layia': overlap })
  const { warnings } = await importWith('./museum.layia')
  expect(warnings).toMatchObject([
    { message: expect.stringContaining('overlaps'), loc: { line: 3 } },
  ])
  await expect(importWith('./museum.layia', { denyWarnings: true })).rejects.toThrow('overlaps')
})

it('loads the building again when the file of a floor changes', async () => {
  write({ 'museum.layia': 'floor 1 from "1.layia"', '1.layia': '[Before] at 0,0 8x4' })
  const server = await createServer({
    root: folder,
    configFile: false,
    logLevel: 'silent',
    plugins: [layia()],
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const load = async () => (await server.transformRequest('/museum.layia'))?.code
    expect(await load()).toContain('Before')
    write({ '1.layia': '[After] at 0,0 8x4' })
    await expect.poll(load, { timeout: 10_000 }).toContain('After')
  } finally {
    await server.close()
  }
}, 20_000)
