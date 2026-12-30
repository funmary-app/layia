import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { version } from '../package.json'
import { run } from './run'
import { UsageError } from './usage-error'

const start = process.cwd()
const folder = mkdtempSync(join(tmpdir(), 'layia-'))

beforeEach(() => {
  mkdirSync(join(folder, 'maps', 'floors'), { recursive: true })
  process.chdir(join(folder, 'maps'))
})

afterEach(() => {
  process.chdir(start)
  rmSync(folder, { recursive: true })
})

const runWith = (args: string[], input = '') => run(args, () => Buffer.from(input))

const overlap = 'floor 1 {\n  [A] at 0,0 4x4\n  [B] at 3,0 4x4\n}\n'
const overlapInFloor = '[A] at 0,0 4x4\n[B] at 3,0 4x4\n'
const broken = 'floor 1 {\n  [A] at 0\n}\n'
const untidy = 'floor  1'
const tidy = 'floor 1\n'

describe('layia check', () => {
  it('prints nothing for a file without problems', () => {
    writeFileSync('main.layia', tidy)
    expect(runWith(['check', 'main.layia'])).toEqual({ output: '', errors: '', hasProblem: false })
  })

  it('prints warnings, which are only a problem with --deny-warnings', () => {
    writeFileSync('main.layia', overlap)
    const { output, hasProblem } = runWith(['check', 'main.layia'])
    expect(output).toMatch(/^main\.layia:3: warning: .+ \(rooms-overlap\)\n$/)
    expect(hasProblem).toBe(false)
    expect(runWith(['check', '--deny-warnings', 'main.layia'])).toEqual({
      output,
      errors: '',
      hasProblem: true,
    })
  })

  it('goes on with the next file after an error', () => {
    writeFileSync('a.layia', broken)
    writeFileSync('b.layia', overlap)
    const { output, hasProblem } = runWith(['check', 'a.layia', 'b.layia'])
    expect(output).toMatch(/^a\.layia:2: error: (?!line).+\nb\.layia:3: warning: .+\n$/)
    expect(hasProblem).toBe(true)
  })

  it('reads the files of floors from the folder of the building', () => {
    process.chdir(folder)
    writeFileSync('maps/main.layia', 'floor 1..2 from "floors/{floor}.layia"\n')
    writeFileSync('maps/floors/1.layia', overlapInFloor)
    writeFileSync('maps/floors/2.layia', '[A] at 0\n')
    const path = join('maps', 'floors', '2.layia')
    expect(runWith(['check', 'maps/main.layia']).output).toContain(`${path}:1: error: `)
    writeFileSync('maps/floors/2.layia', '')
    const floor = join('maps', 'floors', '1.layia')
    expect(runWith(['check', 'maps/main.layia']).output).toContain(`${floor}:2: warning: `)
  })

  it('reports the floor whose file is missing', () => {
    writeFileSync(
      'main.layia',
      'style from "map.css"\nfloor 1 from "floors/1.layia"\nfloor 2..3 from "floors/{floor}.layia"\n',
    )
    writeFileSync('map.css', '')
    writeFileSync('floors/1.layia', '')
    writeFileSync('floors/2.layia', '')
    const { output, hasProblem } = runWith(['check', 'main.layia'])
    expect(output).toMatch(/^main\.layia:3: error: ENOENT.+3\.layia/)
    expect(hasProblem).toBe(true)
  })

  it('reports a missing file even if the building has a mistake', () => {
    writeFileSync('main.layia', 'floor 1 from "1.layia"\nfloor 2 { [A] at 0 }\n')
    const { output } = runWith(['check', 'main.layia'])
    expect(output).toMatch(/ENOENT.+1\.layia/)
  })

  it('reports the style whose CSS file is missing', () => {
    writeFileSync('main.layia', 'floor 1\nstyle from "map.css"\n')
    expect(runWith(['check', 'main.layia'])).toMatchObject({
      output: expect.stringMatching(/^main\.layia:2: error: ENOENT.+map\.css/),
      hasProblem: true,
    })
    writeFileSync('map.css', '')
    expect(runWith(['check', 'main.layia']).output).toBe('')
  })

  it('reads no floor outside of the current folder', () => {
    writeFileSync('main.layia', 'floor 1 from "../1.layia"\n')
    writeFileSync('../1.layia', '')
    expect(runWith(['check', 'main.layia'])).toMatchObject({
      output: expect.stringContaining('main.layia:1: error: ../1.layia is outside'),
      hasProblem: true,
    })
    process.chdir(folder)
    expect(runWith(['check', 'maps/main.layia'])).toEqual({
      output: '',
      errors: '',
      hasProblem: false,
    })
  })

  it('takes the file of a floor on its own', () => {
    writeFileSync('1.layia', overlapInFloor)
    writeFileSync('2.layia', '[A] at 0,0 4x4\n[B] at 0\n')
    const { output } = runWith(['check', '1.layia', '2.layia'])
    expect(output).toMatch(/^1\.layia:2: warning: .+\n2\.layia:2: error: .+\n$/)
  })

  it('reads the standard input', () => {
    expect(runWith(['check', '-'], broken).output).toMatch(/^-:2: error: /)
  })

  it('prints the problems of all files as one JSON array', () => {
    writeFileSync('a.layia', broken)
    writeFileSync('b.layia', overlap)
    const { output, hasProblem } = runWith([
      'check',
      '--json',
      'a.layia',
      'b.layia',
      'missing.layia',
    ])
    expect(JSON.parse(output)).toEqual([
      { file: 'a.layia', line: 2, severity: 'error', message: expect.not.stringMatching(/^line/) },
      {
        file: 'b.layia',
        line: 3,
        severity: 'warning',
        code: 'rooms-overlap',
        message: expect.any(String),
      },
      { file: 'missing.layia', severity: 'error', message: expect.stringContaining('ENOENT') },
    ])
    expect(hasProblem).toBe(true)
  })

  it('prints an empty JSON array for files without problems', () => {
    writeFileSync('main.layia', tidy)
    expect(runWith(['check', '--json', 'main.layia'])).toEqual({
      output: '[]\n',
      errors: '',
      hasProblem: false,
    })
  })

  it('gives the line that is not valid UTF-8 as a number', () => {
    writeFileSync('main.layia', Buffer.from([0x2f, 0x2f, 0x0a, 0x90]))
    const { output } = runWith(['check', '--json', 'main.layia'])
    expect(JSON.parse(output)).toMatchObject([{ file: 'main.layia', line: 2 }])
  })
})

describe('layia format', () => {
  it('writes only the files that change', () => {
    writeFileSync('a.layia', untidy)
    writeFileSync('b.layia', tidy)
    expect(runWith(['format', 'a.layia', 'b.layia'])).toEqual({
      output: 'a.layia: formatted\n',
      errors: '',
      hasProblem: false,
    })
    expect(readFileSync('a.layia', 'utf8')).toBe(tidy)
  })

  it('writes nothing with --check', () => {
    writeFileSync('a.layia', untidy)
    writeFileSync('b.layia', tidy)
    expect(runWith(['format', '--check', 'a.layia', 'b.layia'])).toEqual({
      output: 'a.layia: not formatted\n',
      errors: '',
      hasProblem: true,
    })
    expect(readFileSync('a.layia', 'utf8')).toBe(untidy)
  })

  it.each([
    ['is broken', Buffer.from('floor 1 {'), 'a.layia:1: error: '],
    ['is not UTF-8', Buffer.from([0x66, 0x0a, 0xe3, 0x81, 0x0a, 0x90]), 'a.layia:2: error: '],
  ])('leaves a file alone if it %s', (_, content, message) => {
    writeFileSync('a.layia', content)
    const { output, errors, hasProblem } = runWith(['format', 'a.layia'])
    expect(output).toBe('')
    expect(errors).toContain(message)
    expect(hasProblem).toBe(true)
    expect(readFileSync('a.layia')).toEqual(content)
  })

  it('removes a byte order mark', () => {
    writeFileSync('a.layia', `\u{FEFF}${tidy}`)
    runWith(['format', 'a.layia'])
    expect(readFileSync('a.layia', 'utf8')).toBe(tidy)
  })

  it('formats the standard input to the standard output', () => {
    expect(runWith(['format', '-'], untidy)).toEqual({
      output: tidy,
      errors: '',
      hasProblem: false,
    })
    expect(runWith(['format', '-'], tidy)).toEqual({ output: tidy, errors: '', hasProblem: false })
  })
})

describe('layia migrate', () => {
  it('leaves files without deprecated syntax as they are', () => {
    writeFileSync('main.layia', untidy)
    writeFileSync('floor.layia', overlapInFloor)
    expect(runWith(['migrate', 'main.layia', 'floor.layia'])).toEqual({
      output: 'main.layia: nothing to migrate\nfloor.layia: nothing to migrate\n',
      errors: '',
      hasProblem: false,
    })
    expect(readFileSync('main.layia', 'utf8')).toBe(untidy)
    expect(readFileSync('floor.layia', 'utf8')).toBe(overlapInFloor)
  })

  it('reports a mistake, because the file may need more than a migration', () => {
    writeFileSync('main.layia', broken)
    const { output, errors, hasProblem } = runWith(['migrate', 'main.layia'])
    expect(output).toBe('')
    expect(errors).toMatch(/^main\.layia:2: error: .+\n$/)
    expect(hasProblem).toBe(true)
  })

  it('writes the standard input to the standard output', () => {
    const source = '\ufeff' + untidy
    expect(runWith(['migrate', '-'], source)).toEqual({
      output: source,
      errors: '',
      hasProblem: false,
    })
  })
})

describe('layia draw', () => {
  it('writes a file for each floor, with the floors and the CSS from other files', () => {
    writeFileSync('main.layia', 'style from "map.css"\nfloor B1\nfloor 1 from "1.layia"\n')
    writeFileSync('map.css', '.hall { fill: red }')
    writeFileSync('1.layia', '[Lobby] at 0,0 9x9\n')
    expect(runWith(['draw', 'main.layia'])).toEqual({
      output: 'main-B1.svg: drawn\nmain-1.svg: drawn\n',
      errors: '',
      hasProblem: false,
    })
    const svg = readFileSync('main-1.svg', 'utf8')
    expect(svg).toContain('.hall { fill: red }')
    expect(svg).toContain('Lobby')
  })

  it('writes to the folder after --output, also if it does not exist', () => {
    writeFileSync('floors/main.layia', 'floor 1\n')
    const { output } = runWith(['draw', '--output', 'out/svg', 'floors/main.layia'])
    expect(output).toBe(`${join('out', 'svg', 'main-1.svg')}: drawn\n`)
    expect(readdirSync('out/svg')).toEqual(['main-1.svg'])
  })

  it('writes nothing for a building with a mistake', () => {
    writeFileSync('main.layia', 'floor 1\nfloor 2 from "2.layia"\n')
    writeFileSync('2.layia', '[A] at 0\n')
    const { output, errors, hasProblem } = runWith(['draw', '--output', 'out', 'main.layia'])
    expect(output).toBe('')
    expect(errors).toMatch(/^2\.layia:1: error: /)
    expect(hasProblem).toBe(true)
    expect(existsSync('out')).toBe(false)
  })

  it('does not write two buildings to the same file', () => {
    writeFileSync('main.layia', 'floor A { level: 1 }\n')
    writeFileSync('floors/MAIN.layia', 'floor a { level: 2 }\n')
    const { errors, hasProblem } = runWith([
      'draw',
      '--output',
      'out',
      'main.layia',
      'floors/MAIN.layia',
    ])
    expect(errors).toMatch(/: error: two drawings would be written to /)
    expect(hasProblem).toBe(true)
  })

  it.each([
    ['the folder is a file', ['--output', 'main.layia']],
    ['the name of a drawing is taken by a folder', []],
  ])('reports that it cannot write if %s', (_, options) => {
    writeFileSync('main.layia', 'floor 1\n')
    mkdirSync('main-1.svg')
    const { output, errors, hasProblem } = runWith(['draw', ...options, 'main.layia'])
    expect(output).toBe('')
    expect(errors).toMatch(/^main\.layia: error: .+\n$/)
    expect(hasProblem).toBe(true)
  })

  it('draws the file of a floor on its own', () => {
    writeFileSync('ground.layia', '[Lobby] at 0,0 9x9\n')
    expect(runWith(['draw', 'ground.layia']).output).toBe('ground.svg: drawn\n')
    expect(readFileSync('ground.svg', 'utf8')).toContain('Lobby')
  })

  it('reads the standard input', () => {
    expect(runWith(['draw', '-'], 'floor 1').output).toBe('map-1.svg: drawn\n')
    expect(existsSync('map-1.svg')).toBe(true)
  })

  it('prints the drawings of every file as one JSON list with --json, and writes nothing', () => {
    writeFileSync('main.layia', 'floor 2 [Upper]\nfloor 1\n')
    writeFileSync('ground.layia', '[Lobby] at 0,0 9x9\n')
    const before = readdirSync('.')
    const { output } = runWith(['draw', '--json', 'main.layia', 'ground.layia'])
    expect(JSON.parse(output)).toEqual([
      { file: 'main.layia', label: '2', name: 'Upper', svg: expect.stringContaining('<svg') },
      { file: 'main.layia', label: '1', svg: expect.stringContaining('<svg') },
      { file: 'ground.layia', svg: expect.stringContaining('Lobby') },
    ])
    expect(readdirSync('.')).toEqual(before)
  })

  it('keeps the output valid JSON if a file has a mistake', () => {
    writeFileSync('main.layia', broken)
    const { output, errors, hasProblem } = runWith(['draw', '--json', 'main.layia'])
    expect(JSON.parse(output)).toEqual([])
    expect(errors).toMatch(/^main\.layia:2: error: /)
    expect(hasProblem).toBe(true)
  })
})

describe('--stdin-path', () => {
  it('finds the other files next to the path, which does not have to exist', () => {
    writeFileSync('floors/1.layia', '[Lobby] at 0,0 9x9\n')
    const { output } = runWith(
      ['draw', '--json', '--stdin-path', 'floors/new.layia', '-'],
      'floor 1 from "1.layia"',
    )
    expect(JSON.parse(output)).toEqual([
      { file: 'floors/new.layia', label: '1', svg: expect.stringContaining('Lobby') },
    ])
  })

  it('names the drawings after the path', () => {
    const { output } = runWith(['draw', '--stdin-path', 'floors/new.layia', '-'], 'floor 1')
    expect(output).toBe('new-1.svg: drawn\n')
  })

  it.each(['check', 'draw'])('names the path in the errors of %s', (command) => {
    const { output, errors } = runWith([command, '--stdin-path', 'floors/new.layia', '-'], broken)
    expect(output + errors).toMatch(/^floors\/new\.layia:2: error: /)
  })
})

describe('layia', () => {
  it('shows its version and its help', () => {
    expect(runWith(['--version']).output).toBe(`${version}\n`)
    const { output } = runWith(['--help'])
    expect(output).toContain('layia format [--check] FILE...')
    expect(runWith(['check', '--help']).output).toBe(output)
  })

  it.each([
    ['no command', []],
    ['an unknown command', ['lint', 'main.layia']],
    ['no file', ['check']],
    ['an option of another command', ['check', '--check', 'main.layia']],
    ['the standard input twice', ['check', '-', '-']],
    ['an empty folder', ['draw', '--output=', 'main.layia']],
    ['a folder for drawings that are printed', ['draw', '--json', '--output', 'out', 'main.layia']],
    ['a path without the standard input', ['draw', '--stdin-path', 'a.layia', 'main.layia']],
    ['an empty path', ['check', '--stdin-path=', '-']],
  ])('rejects %s', (_, args) => {
    expect(() => runWith(args)).toThrow(UsageError)
  })
})
