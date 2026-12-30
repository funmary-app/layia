import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { ESLint, type Linter } from 'eslint'
import { build } from 'tsdown'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import plugin from './index'

let folder: string

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'layia-eslint-'))
})

afterEach(() => {
  rmSync(folder, { recursive: true, maxRetries: 5 })
})

const write = (files: Record<string, string>) => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true })
    writeFileSync(join(folder, path), text)
  }
}

const lint = async (path: string, ...configs: Linter.Config[]) => {
  const eslint = new ESLint({
    cwd: folder,
    overrideConfigFile: true,
    overrideConfig: [plugin.configs.recommended, ...configs],
  })
  const [result] = await eslint.lintFiles(path)
  return result?.messages ?? []
}

const overlap = 'floor 1 {\n  [A] at 0,0 4x4\n  [B] at 3,0 4x4\n}\n'

describe('the language', () => {
  it('reports nothing for a valid map', async () => {
    write({ 'a.layia': 'floor 1 {\n  [A] at 0,0 4x4\n}\n', 'empty.layia': '' })
    expect(await lint('a.layia')).toEqual([])
  })

  it('reports a warning as a rule with its code, on its whole line', async () => {
    write({ 'a.layia': overlap })
    expect(await lint('a.layia')).toMatchObject([
      { ruleId: 'layia/rooms-overlap', severity: 2, line: 3, column: 3, endLine: 3, endColumn: 17 },
    ])
  })

  it('can turn a warning off, in the configuration and with allow', async () => {
    write({
      'a.layia': overlap,
      'b.layia': overlap.replace('[B] at 3,0 4x4', '[B] at 3,0 4x4 { allow: "rooms-overlap" }'),
    })
    const off: Linter.Config = {
      files: ['**/*.layia'],
      rules: { 'layia/rooms-overlap': 'off' },
    }
    expect(await lint('a.layia', off)).toEqual([])
    expect(await lint('b.layia')).toEqual([])
  })

  it('reports an error as a parsing error', async () => {
    write({ 'a.layia': 'floor 1 {\n  [A] at 0\n}\n' })
    const messages = await lint('a.layia')
    expect(messages).toMatchObject([{ fatal: true, ruleId: null, line: 2 }])
    expect(messages[0]?.message).not.toMatch(/line 2/)
  })

  it('reports a file that is missing', async () => {
    write({
      'css.layia': '\nstyle from "no.css"\nfloor 1 { [A] at 0,0 2x2 { style from "no-room.css" } }',
      'floor.layia': '\nfloor 1 from "no.layia"',
    })
    expect(await lint('css.layia')).toMatchObject([
      { line: 2, message: expect.stringContaining('no.css') },
      { line: 3, message: expect.stringContaining('no-room.css') },
    ])
    expect(await lint('floor.layia')).toMatchObject([
      { line: 2, message: expect.stringContaining('no.layia') },
    ])
  })

  it('reports a problem in the file of a floor only there', async () => {
    write({
      'a.layia': 'building: "A"\nfloor 1 from "floors/1.layia"',
      'floors/1.layia': '[A] at 0,0 4x4\n[B] at 3,0 4x4\n',
    })
    expect(await lint('a.layia')).toEqual([])
    expect(await lint('floors/1.layia')).toMatchObject([{ ruleId: 'layia/rooms-overlap', line: 2 }])
  })

  it('reports an error in the file of a floor only there', async () => {
    write({ 'a.layia': 'floor 1 from "1.layia"', '1.layia': '\n[A] at 0,0 4x4 { wrong }' })
    expect(await lint('a.layia')).toEqual([])
    expect(await lint('1.layia')).toMatchObject([{ fatal: true, line: 2 }])
  })

  it('reports a problem of a floor that only the building shows', async () => {
    write({
      'a.layia': 'floor 1\n\nfloor 2..3 from "floors/{floor}.layia"',
      'floors/2.layia': '\nname-ja: "2階"',
      'floors/3.layia': '',
    })
    expect(await lint('floors/2.layia')).toEqual([])
    expect(await lint('a.layia')).toMatchObject([
      { fatal: true, line: 3, message: expect.stringContaining('floors/2.layia:2: ') },
    ])
  })
})

describe('valid-import', () => {
  const javaScript: Linter.Config = {
    files: ['**/*.js'],
    plugins: { layia: plugin },
    rules: { 'layia/valid-import': 'error' },
  }

  it('reports the problems of imported maps at the import', async () => {
    write({
      'maps/a.layia': overlap,
      'maps/b.layia': 'floor 1 from "1.layia"',
      'maps/1.layia': '[A] at 0',
      'maps/fine.layia': 'floor 1',
      'src/main.js': [
        "import a from '../maps/a.layia'",
        "import fine from '../maps/fine.layia'",
        "import other from 'package/map.layia'",
        "export { default } from '../maps/b.layia?svg'",
        "import('./missing.layia')",
        "import('./latin1.layia')",
      ].join('\n'),
    })
    writeFileSync(join(folder, 'src/latin1.layia'), Buffer.from('floor 1 [é]', 'latin1'))
    expect(await lint('src/main.js', javaScript)).toMatchObject([
      { line: 1, message: expect.stringMatching(/^\.\.\/maps\/a\.layia:3: .*overlaps/) },
      { line: 4, message: expect.stringMatching(/^\.\.\/maps\/1\.layia:1: /) },
      { line: 5, message: './missing.layia cannot be read' },
      { line: 6, message: './latin1.layia cannot be read' },
    ])
  })

  it('works in Oxlint', async () => {
    const root = join(import.meta.dirname, '../../..')
    await build({
      config: false,
      entry: { plugin: join(import.meta.dirname, 'index.ts') },
      outDir: folder,
      clean: false,
      dts: false,
      logLevel: 'silent',
      alias: { layia: join(root, 'packages/layia/src/index.ts') },
      deps: { alwaysBundle: ['layia'], onlyBundle: false },
    })
    write({
      'package.json': '{ "type": "module" }',
      'maps/a.layia': overlap,
      'main.js': "export { default } from './maps/a.layia'",
      '.oxlintrc.json': JSON.stringify({
        jsPlugins: [{ name: 'layia', specifier: './plugin.mjs' }],
        rules: { 'layia/valid-import': 'error' },
      }),
    })
    const require = createRequire(import.meta.url)
    const oxlint = join(dirname(require.resolve('oxlint/package.json')), 'bin/oxlint')
    const { stdout } = spawnSync(process.execPath, [oxlint, '--format', 'json', 'main.js'], {
      cwd: folder,
      encoding: 'utf8',
    })
    expect(JSON.parse(stdout).diagnostics).toMatchObject([
      {
        code: 'layia(valid-import)',
        message: expect.stringMatching(/^maps\/a\.layia:3: .*overlaps/),
      },
    ])
  }, 30_000)
})
